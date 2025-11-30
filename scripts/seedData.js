const mongoose = require('mongoose');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance-system');
    console.log('MongoDB Connected for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Cleared existing data');

    // Create Manager
    const manager = new User({
      name: 'Manager User',
      email: 'manager@example.com',
      password: 'manager123',
      role: 'manager',
      employeeId: 'MGR001',
      department: 'Management'
    });
    await manager.save();
    console.log('Created manager:', manager.email);

    // Create Employees
    const employees = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'employee123',
        employeeId: 'EMP001',
        department: 'Engineering'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'employee123',
        employeeId: 'EMP002',
        department: 'Engineering'
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: 'employee123',
        employeeId: 'EMP003',
        department: 'Sales'
      },
      {
        name: 'Alice Williams',
        email: 'alice@example.com',
        password: 'employee123',
        employeeId: 'EMP004',
        department: 'Marketing'
      },
      {
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: 'employee123',
        employeeId: 'EMP005',
        department: 'Sales'
      }
    ];

    const createdEmployees = [];
    for (const emp of employees) {
      const user = new User(emp);
      await user.save();
      createdEmployees.push(user);
      console.log('Created employee:', user.email);
    }

    // Create sample attendance data for the last 30 days
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      for (const employee of createdEmployees) {
        // Skip some days randomly to simulate absences
        if (Math.random() > 0.15) { // 85% attendance rate
          const checkInHour = Math.floor(Math.random() * 3) + 8; // 8-10 AM
          const checkInMinute = Math.floor(Math.random() * 60);
          const checkInTime = new Date(date);
          checkInTime.setHours(checkInHour, checkInMinute, 0, 0);

          let status = 'present';
          if (checkInHour >= 9) {
            status = checkInHour >= 10 ? 'half-day' : 'late';
          }

          const checkOutHour = Math.floor(Math.random() * 3) + 17; // 5-7 PM
          const checkOutMinute = Math.floor(Math.random() * 60);
          const checkOutTime = new Date(date);
          checkOutTime.setHours(checkOutHour, checkOutMinute, 0, 0);

          const totalHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

          const attendance = new Attendance({
            userId: employee._id,
            date: date,
            checkInTime: checkInTime,
            checkOutTime: checkOutTime,
            status: status,
            totalHours: parseFloat(totalHours)
          });

          await attendance.save();
        }
      }
    }

    console.log('Created sample attendance data for last 30 days');
    console.log('\nSeed data created successfully!');
    console.log('\nLogin credentials:');
    console.log('Manager - Email: manager@example.com, Password: manager123');
    console.log('Employee - Email: john@example.com, Password: employee123');
    console.log('(Same password for all employees)');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

