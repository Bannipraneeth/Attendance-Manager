import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const EmployeeDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.role !== 'employee') {
      navigate('/manager/dashboard')
      return
    }
    fetchDashboardData()
  }, [user, navigate])

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get(`${API_URL}/dashboard/employee`)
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
      <h1>Employee Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{dashboardData.todayStatus.checkedIn ? '✓' : '✗'}</h3>
          <p>Today's Status: {dashboardData.todayStatus.status}</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.monthlySummary.present}</h3>
          <p>Present Days</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.monthlySummary.absent}</h3>
          <p>Absent Days</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.monthlySummary.late}</h3>
          <p>Late Days</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.monthlySummary.totalHours}</h3>
          <p>Total Hours (This Month)</p>
        </div>
      </div>

      <div className="card">
        <h2>Today's Status</h2>
        <p><strong>Checked In:</strong> {dashboardData.todayStatus.checkedIn ? 'Yes' : 'No'}</p>
        <p><strong>Checked Out:</strong> {dashboardData.todayStatus.checkedOut ? 'Yes' : 'No'}</p>
        {dashboardData.todayStatus.checkInTime && (
          <p><strong>Check In Time:</strong> {new Date(dashboardData.todayStatus.checkInTime).toLocaleString()}</p>
        )}
        {dashboardData.todayStatus.checkOutTime && (
          <p><strong>Check Out Time:</strong> {new Date(dashboardData.todayStatus.checkOutTime).toLocaleString()}</p>
        )}
        <div style={{ marginTop: '20px' }}>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/mark-attendance')}
          >
            Mark Attendance
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Recent Attendance (Last 7 Days)</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Status</th>
              <th>Hours</th>
            </tr>
          </thead>
          <tbody>
            {dashboardData.recentAttendance.map((attendance, index) => (
              <tr key={index}>
                <td>{new Date(attendance.date).toLocaleDateString()}</td>
                <td>{attendance.checkInTime ? new Date(attendance.checkInTime).toLocaleTimeString() : 'N/A'}</td>
                <td>{attendance.checkOutTime ? new Date(attendance.checkOutTime).toLocaleTimeString() : 'N/A'}</td>
                <td>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: attendance.status === 'present' ? '#d4edda' : 
                                   attendance.status === 'late' ? '#fff3cd' : 
                                   attendance.status === 'absent' ? '#f8d7da' : '#ffeaa7',
                    color: attendance.status === 'present' ? '#155724' : 
                           attendance.status === 'late' ? '#856404' : 
                           attendance.status === 'absent' ? '#721c24' : '#b8860b'
                  }}>
                    {attendance.status}
                  </span>
                </td>
                <td>{attendance.totalHours || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default EmployeeDashboard

