const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Lead = require('./models/Lead');
const Activity = require('./models/Activity');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    await User.deleteMany({});
    await Lead.deleteMany({});
    await Activity.deleteMany({});

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@crm.com',
      password: 'admin123',
      role: 'admin',
      employeeId: 'EMP000',
      languages: ['English', 'Hindi', 'Marathi', 'Kannada', 'Bengali'],
      status: 'Active'
    });
    console.log('Admin created:', admin.email);

    const employees = await User.create([
      {
        name: 'Rahul Sharma',
        email: 'rahul@crm.com',
        password: 'rahul@crm.com',
        role: 'user',
        employeeId: 'EMP001',
        languages: ['Hindi', 'English'],
        status: 'Active'
      },
      {
        name: 'Priya Deshmukh',
        email: 'priya@crm.com',
        password: 'priya@crm.com',
        role: 'user',
        employeeId: 'EMP002',
        languages: ['Marathi', 'Hindi'],
        status: 'Active'
      },
      {
        name: 'Anand Kulkarni',
        email: 'anand@crm.com',
        password: 'anand@crm.com',
        role: 'user',
        employeeId: 'EMP003',
        languages: ['Kannada', 'English'],
        status: 'Active'
      },
      {
        name: 'Sneha Banerjee',
        email: 'sneha@crm.com',
        password: 'sneha@crm.com',
        role: 'user',
        employeeId: 'EMP004',
        languages: ['Bengali', 'Hindi', 'English'],
        status: 'Active'
      },
      {
        name: 'Vikram Patil',
        email: 'vikram@crm.com',
        password: 'vikram@crm.com',
        role: 'user',
        employeeId: 'EMP005',
        languages: ['Marathi', 'Kannada'],
        status: 'Inactive'
      }
    ]);
    console.log('Employees created:', employees.length);

    const leads = await Lead.create([
      { name: 'Amit Kumar', email: 'amit@test.com', source: 'Website', date: new Date(), location: 'Mumbai', language: 'Hindi', assignedTo: employees[0]._id, status: 'Ongoing', type: 'Hot' },
      { name: 'Sita Patel', email: 'sita@test.com', source: 'Referral', date: new Date(), location: 'Pune', language: 'Marathi', assignedTo: employees[1]._id, status: 'Ongoing', type: 'Warm' },
      { name: 'Raj Hegde', email: 'raj@test.com', source: 'LinkedIn', date: new Date(), location: 'Bangalore', language: 'Kannada', assignedTo: employees[2]._id, status: 'Closed', type: 'Hot' },
      { name: 'Meera Das', email: 'meera@test.com', source: 'Website', date: new Date(), location: 'Kolkata', language: 'Bengali', assignedTo: employees[3]._id, status: 'Ongoing', type: 'Cold' },
      { name: 'Arjun Joshi', email: 'arjun@test.com', source: 'Campaign', date: new Date(), location: 'Nagpur', language: 'Marathi', assignedTo: employees[1]._id, status: 'Ongoing' },
      { name: 'Pooja Singh', email: 'pooja@test.com', source: 'Website', date: new Date(), location: 'Delhi', language: 'Hindi', assignedTo: employees[0]._id, status: 'Closed', type: 'Hot' },
      { name: 'Kiran Rao', email: 'kiran@test.com', source: 'Referral', date: new Date(), location: 'Mysore', language: 'Kannada', assignedTo: employees[2]._id, status: 'Ongoing', type: 'Warm' },
      { name: 'Neha Ghosh', email: 'neha@test.com', source: 'LinkedIn', date: new Date(), location: 'Howrah', language: 'Bengali', assignedTo: employees[3]._id, status: 'Ongoing' },
      { name: 'Deepak More', email: 'deepak@test.com', source: 'Campaign', date: new Date(), location: 'Thane', language: 'Marathi', assignedTo: employees[1]._id, status: 'Closed', type: 'Hot' },
      { name: 'Ravi Verma', email: 'ravi@test.com', source: 'Website', date: new Date(), location: 'Lucknow', language: 'Hindi', assignedTo: null, status: 'Ongoing' }
    ]);
    console.log('Leads created:', leads.length);

    await Activity.create([
      { type: 'Employee Created', message: 'New employee "Rahul Sharma" (EMP001) was created' },
      { type: 'Employee Created', message: 'New employee "Priya Deshmukh" (EMP002) was created' },
      { type: 'Lead Assigned', message: 'Lead "Amit Kumar" assigned to Rahul Sharma' },
      { type: 'Lead Assigned', message: 'Lead "Sita Patel" assigned to Priya Deshmukh' },
      { type: 'Lead Status Updated', message: 'Lead "Raj Hegde" updated - Status: Closed, Type: Hot' },
      { type: 'Lead Assigned', message: 'Lead "Meera Das" assigned to Sneha Banerjee' },
      { type: 'Lead Status Updated', message: 'Lead "Pooja Singh" updated - Status: Closed, Type: Hot' }
    ]);
    console.log('Activities created');

    console.log('\nSeed completed successfully!');
    console.log('Admin login: admin@crm.com / admin123');
    console.log('User login: rahul@crm.com / rahul@crm.com');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
