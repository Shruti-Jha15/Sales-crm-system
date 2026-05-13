const express = require('express');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const { protect, adminOnly } = require('../middleware/auth');
const generateEmployeeId = require('../utils/generateEmployeeId');

const router = express.Router();

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, search = '' } = req.query;
    const limit = 8;
    const skip = (page - 1) * limit;

    const query = { role: 'user' };
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const employeesWithLeads = await Promise.all(
      employees.map(async (emp) => {
        const assignedLeads = await Lead.countDocuments({ assignedTo: emp._id });
        const closedLeads = await Lead.countDocuments({ assignedTo: emp._id, status: 'Closed' });
        return {
          ...emp.toObject(),
          assignedLeads,
          closedLeads
        };
      })
    );

    res.json({
      employees: employeesWithLeads,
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
    const { name, email, languages, status } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }

    const employeeId = await generateEmployeeId();

    const user = await User.create({
      name,
      email,
      password: email,
      role: 'user',
      employeeId,
      languages: languages || [],
      status: status || 'Active'
    });

    await Activity.create({
      type: 'Employee Created',
      message: `New employee "${name}" (${employeeId}) was created`
    });

    const userObj = user.toObject();
    delete userObj.password;
    res.status(201).json(userObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, languages, status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.languages = languages || user.languages;
    user.status = status || user.status;

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;
    res.json(userObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/bulk-delete', protect, adminOnly, async (req, res) => {
  try {
    const { ids } = req.body;
    await User.deleteMany({ _id: { $in: ids } });
    res.json({ message: `${ids.length} employees deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
