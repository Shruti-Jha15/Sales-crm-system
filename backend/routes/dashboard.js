const express = require('express');
const Lead = require('../models/Lead');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, async (req, res) => {
  try {
    const unassignedLeads = await Lead.countDocuments({ assignedTo: null });

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const assignedThisWeek = await Lead.countDocuments({
      assignedTo: { $ne: null },
      createdAt: { $gte: startOfWeek }
    });

    const activeSalesPeople = await User.countDocuments({ role: 'user', status: 'Active' });

    const totalAssigned = await Lead.countDocuments({ assignedTo: { $ne: null } });
    const totalClosed = await Lead.countDocuments({ status: 'Closed' });
    const conversionRate = totalAssigned > 0
      ? ((totalClosed / totalAssigned) * 100).toFixed(1)
      : 0;

    res.json({
      unassignedLeads,
      assignedThisWeek,
      activeSalesPeople,
      conversionRate: parseFloat(conversionRate)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/graph', protect, async (req, res) => {
  try {
    const days = 14;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const assigned = await Lead.countDocuments({
        assignedTo: { $ne: null },
        createdAt: { $gte: date, $lt: nextDate }
      });

      const closed = await Lead.countDocuments({
        status: 'Closed',
        createdAt: { $gte: date, $lt: nextDate }
      });

      const rate = assigned > 0 ? ((closed / assigned) * 100).toFixed(1) : 0;

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      data.push({
        day: dayNames[date.getDay()],
        date: date.toISOString().split('T')[0],
        conversionRate: parseFloat(rate)
      });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/activities', protect, async (req, res) => {
  try {
    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(7);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/active-sales', protect, async (req, res) => {
  try {
    const { search = '' } = req.query;
    const query = { role: 'user', status: 'Active' };
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const users = await User.find(query).select('-password');

    const usersWithLeads = await Promise.all(
      users.map(async (user) => {
        const assignedLeads = await Lead.countDocuments({ assignedTo: user._id });
        const closedLeads = await Lead.countDocuments({ assignedTo: user._id, status: 'Closed' });
        return {
          ...user.toObject(),
          assignedLeads,
          closedLeads
        };
      })
    );

    res.json(usersWithLeads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
