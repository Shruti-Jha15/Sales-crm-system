const User = require('../models/User');

async function generateEmployeeId() {
  const lastUser = await User.findOne({ employeeId: { $regex: /^EMP/ } })
    .sort({ employeeId: -1 });

  if (!lastUser) return 'EMP001';

  const lastNum = parseInt(lastUser.employeeId.replace('EMP', ''));
  const nextNum = lastNum + 1;
  return `EMP${String(nextNum).padStart(3, '0')}`;
}

module.exports = generateEmployeeId;
