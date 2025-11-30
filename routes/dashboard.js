const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { auth, isManager } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/employee
// @desc    Get employee dashboard stats
// @access  Private (Employee)
router.get('/employee', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's status
    const todayAttendance = await Attendance.findOne({
      userId: req.user._id,
      date: { $gte: today, $lt: tomorrow }
    });

    // This month's summary
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();
    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);

    const monthAttendance = await Attendance.find({
      userId: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    });

    const present = monthAttendance.filter(a => a.status === 'present').length;
    const absent = monthAttendance.filter(a => a.status === 'absent').length;
    const late = monthAttendance.filter(a => a.status === 'late').length;
    const totalHours = monthAttendance.reduce((sum, a) => sum + parseFloat(a.totalHours || 0), 0);

    // Recent attendance (last 7 days)
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentAttendance = await Attendance.find({
      userId: req.user._id,
      date: { $gte: sevenDaysAgo, $lt: tomorrow }
    }).sort({ date: -1 }).limit(7);

    res.json({
      todayStatus: {
        checkedIn: !!todayAttendance?.checkInTime,
        checkedOut: !!todayAttendance?.checkOutTime,
        status: todayAttendance?.status || 'absent',
        checkInTime: todayAttendance?.checkInTime || null,
        checkOutTime: todayAttendance?.checkOutTime || null
      },
      monthlySummary: {
        present,
        absent,
        late,
        totalHours: totalHours.toFixed(2)
      },
      recentAttendance: recentAttendance.map(a => ({
        date: a.date,
        checkInTime: a.checkInTime,
        checkOutTime: a.checkOutTime,
        status: a.status,
        totalHours: a.totalHours
      }))
    });
  } catch (error) {
    console.error('Get employee dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/dashboard/manager
// @desc    Get manager dashboard stats
// @access  Private (Manager)
router.get('/manager', auth, isManager, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get all existing employees first
    const allEmployees = await User.find({ role: 'employee' });
    const totalEmployees = allEmployees.length;
    const employeeIds = allEmployees.map(e => e._id);

    // Today's attendance - only for existing employees
    const todayAttendance = await Attendance.find({
      userId: { $in: employeeIds },
      date: { $gte: today, $lt: tomorrow }
    }).populate('userId', 'name employeeId department');

    // Filter out records with null userId (safety check for edge cases)
    const validTodayAttendance = todayAttendance.filter(a => a.userId && a.userId._id);

    const presentToday = validTodayAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const absentToday = totalEmployees - presentToday;
    const lateToday = validTodayAttendance.filter(a => a.status === 'late').length;

    // Weekly attendance trend (last 7 days)
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Weekly attendance - only for existing employees
    const weeklyAttendance = await Attendance.find({
      userId: { $in: employeeIds },
      date: { $gte: sevenDaysAgo, $lt: tomorrow }
    }).populate('userId', '_id');

    // Filter out records with null userId (safety check for edge cases)
    const validWeeklyAttendance = weeklyAttendance.filter(a => a.userId && a.userId._id);

    const weeklyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayAttendance = validWeeklyAttendance.filter(a => {
        const aDate = new Date(a.date);
        return aDate >= date && aDate < nextDate;
      });

      weeklyTrend.push({
        date: date.toISOString().split('T')[0],
        present: dayAttendance.filter(a => a.status === 'present' || a.status === 'late').length,
        absent: totalEmployees - dayAttendance.filter(a => a.status === 'present' || a.status === 'late').length
      });
    }

    // Department-wise attendance
    const departments = await User.distinct('department', { role: 'employee' });
    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const deptEmployees = allEmployees.filter(e => e.department === dept);
        const deptEmployeeIds = deptEmployees.map(e => e._id);
        const deptAttendance = await Attendance.find({
          userId: { $in: deptEmployeeIds },
          date: { $gte: today, $lt: tomorrow }
        });
        return {
          department: dept,
          total: deptEmployees.length,
          present: deptAttendance.filter(a => a.status === 'present' || a.status === 'late').length,
          absent: deptEmployees.length - deptAttendance.filter(a => a.status === 'present' || a.status === 'late').length
        };
      })
    );

    // Absent employees today
    const presentEmployeeIds = validTodayAttendance
      .map(a => a.userId._id.toString());
    const absentEmployees = allEmployees
      .filter(e => !presentEmployeeIds.includes(e._id.toString()))
      .map(e => ({
        name: e.name,
        employeeId: e.employeeId,
        department: e.department
      }));

    res.json({
      totalEmployees,
      todayAttendance: {
        present: presentToday,
        absent: absentToday,
        late: lateToday
      },
      weeklyTrend,
      departmentStats,
      absentEmployees
    });
  } catch (error) {
    console.error('Get manager dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

