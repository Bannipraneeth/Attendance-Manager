import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const ManagerDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.role !== 'manager') {
      navigate('/dashboard')
      return
    }
    fetchDashboardData()
  }, [user, navigate])

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get(`${API_URL}/dashboard/manager`)
      setDashboardData(res.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>
  if (!dashboardData) return <div className="error">Failed to load dashboard data</div>

  return (
    <div className="container">
      <h1>Manager Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{dashboardData.totalEmployees}</h3>
          <p>Total Employees</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.todayAttendance.present}</h3>
          <p>Present Today</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.todayAttendance.absent}</h3>
          <p>Absent Today</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.todayAttendance.late}</h3>
          <p>Late Arrivals Today</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div className="card">
          <h2>Weekly Attendance Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="present" stroke="#28a745" name="Present" />
              <Line type="monotone" dataKey="absent" stroke="#dc3545" name="Absent" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Department-wise Attendance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData.departmentStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" fill="#28a745" name="Present" />
              <Bar dataKey="absent" fill="#dc3545" name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2>Absent Employees Today</h2>
        {dashboardData.absentEmployees.length === 0 ? (
          <p>All employees are present today!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.absentEmployees.map((employee, index) => (
                <tr key={index}>
                  <td>{employee.employeeId}</td>
                  <td>{employee.name}</td>
                  <td>{employee.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default ManagerDashboard

