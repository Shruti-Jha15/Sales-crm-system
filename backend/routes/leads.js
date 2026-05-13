const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const assignLead = require('../utils/assignLead');

const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, status, language, search = '' } = req.query;
    const limit = 10;
    const skip = (page - 1) * limit;

    const query = {};

    if (req.user.role === 'user') {
      query.assignedTo = req.user._id;
    }

    if (status && status !== 'All') {
      query.status = status;
    }
    if (language && language !== 'All') {
      query.language = language;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      leads,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, source, date, location, language } = req.body;

    const assignedUserId = await assignLead(language);

    const lead = await Lead.create({
      name,
      email,
      source,
      date: date || Date.now(),
      location,
      language,
      assignedTo: assignedUserId,
      status: 'Ongoing'
    });

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'name employeeId');

    const assignedName = populated.assignedTo ? populated.assignedTo.name : 'Unassigned';
    await Activity.create({
      type: 'Lead Assigned',
      message: `Lead "${name}" assigned to ${assignedName}`
    });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { type, status, scheduledDate } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    if (type !== undefined) lead.type = type;
    if (status !== undefined) lead.status = status;
    if (scheduledDate !== undefined) lead.scheduledDate = scheduledDate;

    await lead.save();

    await Activity.create({
      type: 'Lead Status Updated',
      message: `Lead "${lead.name}" updated - Status: ${lead.status}, Type: ${lead.type || 'N/A'}`
    });

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'name employeeId');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/upload-csv', protect, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const results = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    const leadPromises = results.map(async (row) => {
      const language = row.Language || row.language;
      const assignedUserId = await assignLead(language);

      const lead = await Lead.create({
        name: row.Name || row.name,
        email: row.Email || row.email,
        source: row.Source || row.source || '',
        date: row.Date || row.date || Date.now(),
        location: row.Location || row.location || '',
        language: language,
        assignedTo: assignedUserId,
        status: 'Ongoing'
      });

      const assignedUser = assignedUserId
        ? await User.findById(assignedUserId).select('name')
        : null;

      await Activity.create({
        type: 'Lead Assigned',
        message: `Lead "${lead.name}" assigned to ${assignedUser ? assignedUser.name : 'Unassigned'}`
      });

      return lead;
    });

    const createdLeads = await Promise.all(leadPromises);

    fs.unlinkSync(req.file.path);

    res.status(201).json({
      message: `${createdLeads.length} leads uploaded successfully`,
      count: createdLeads.length
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
