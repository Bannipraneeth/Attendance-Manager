import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const MarkAttendance = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [todayStatus, setTodayStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (user?.role !== 'employee') {
      navigate('/manager/dashboard')
      return
    }
    fetchTodayStatus()
  }, [user, navigate])

  const fetchTodayStatus = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance/today`)
      setTodayStatus(res.data)
    } catch (error) {
      console.error('Error fetching today status:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    setActionLoading(true)
    setMessage(null)
    try {
      await axios.post(`${API_URL}/attendance/checkin`)
      setMessage({ type: 'success', text: 'Checked in successfully!' })
      fetchTodayStatus()
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to check in' })
    } finally {
      setActionLoading(false)
    }
  }

  const handleCheckOut = async () => {
    setActionLoading(true)
    setMessage(null)
    try {
      await axios.post(`${API_URL}/attendance/checkout`)
      setMessage({ type: 'success', text: 'Checked out successfully!' })
      fetchTodayStatus()
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to check out' })
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="container">
      <h1>Mark Attendance</h1>
      
      {message && (
        <div className={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </div>
      )}

      <div className="card">
        <h2>Today's Attendance</h2>
        <div style={{ marginBottom: '20px' }}>
          <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
          <p><strong>Status:</strong> 
            <span style={{
              padding: '4px 8px',
              borderRadius: '4px',
              marginLeft: '10px',
              backgroundColor: todayStatus?.status === 'present' ? '#d4edda' : 
                             todayStatus?.status === 'late' ? '#fff3cd' : 
                             todayStatus?.status === 'absent' ? '#f8d7da' : '#ffeaa7',
              color: todayStatus?.status === 'present' ? '#155724' : 
                     todayStatus?.status === 'late' ? '#856404' : 
                     todayStatus?.status === 'absent' ? '#721c24' : '#b8860b'
            }}>
              {todayStatus?.status || 'absent'}
            </span>
          </p>
          {todayStatus?.checkInTime && (
            <p><strong>Check In Time:</strong> {new Date(todayStatus.checkInTime).toLocaleString()}</p>
          )}
          {todayStatus?.checkOutTime && (
            <p><strong>Check Out Time:</strong> {new Date(todayStatus.checkOutTime).toLocaleString()}</p>
          )}
          {todayStatus?.totalHours > 0 && (
            <p><strong>Total Hours:</strong> {todayStatus.totalHours}</p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {!todayStatus?.checkedIn && (
            <button
              className="btn btn-success"
              onClick={handleCheckIn}
              disabled={actionLoading}
            >
              {actionLoading ? 'Processing...' : 'Check In'}
            </button>
          )}
          {todayStatus?.checkedIn && !todayStatus?.checkedOut && (
            <button
              className="btn btn-danger"
              onClick={handleCheckOut}
              disabled={actionLoading}
            >
              {actionLoading ? 'Processing...' : 'Check Out'}
            </button>
          )}
          {todayStatus?.checkedIn && todayStatus?.checkedOut && (
            <p style={{ color: '#28a745', fontWeight: 'bold' }}>
              ✓ You have completed today's attendance
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default MarkAttendance

