const User = require('../models/User');
const Lead = require('../models/Lead');

const THRESHOLD = 3;

async function assignLead(language) {
  const eligibleUsers = await User.find({
    role: 'user',
    status: 'Active',
    languages: language
  });

  if (eligibleUsers.length === 0) return null;

  const userLeadCounts = await Promise.all(
    eligibleUsers.map(async (user) => {
      const count = await Lead.countDocuments({
        assignedTo: user._id,
        status: 'Ongoing'
      });
      return { userId: user._id, count };
    })
  );

  userLeadCounts.sort((a, b) => a.count - b.count);

  const underThreshold = userLeadCounts.filter(u => u.count < THRESHOLD);
  if (underThreshold.length > 0) {
    return underThreshold[0].userId;
  }

  return userLeadCounts[0].userId;
}

module.exports = assignLead;
