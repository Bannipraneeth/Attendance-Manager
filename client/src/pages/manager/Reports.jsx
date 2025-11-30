import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const Reports = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [todayStatus, setTodayStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: ''
  })
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    if (user?.role !== 'manager') {
      navigate('/dashboard')
      return
    }
    fetchEmployees()
    fetchTodayStatus()
    fetchSummary()
  }, [user, navigate])

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance/all`)
      const uniqueEmployees = [...new Map(res.data.map(item => [
        item.userId._id,
        { id: item.userId._id, name: item.userId.name, employeeId: item.userId.employeeId }
      ])).values()]
      setEmployees(uniqueEmployees)
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
  }

  const fetchTodayStatus = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance/today-status`)
      setTodayStatus(res.data)
    } catch (error) {
      console.error('Error fetching today status:', error)
    }
  }

  const fetchSummary = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_URL}/attendance/summary`)
      setSummary(res.data)
    } catch (error) {
      console.error('Error fetching summary:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      const params = {}
      if (filters.startDate) params.startDate = filters.startDate
      if (filters.endDate) params.endDate = filters.endDate
      if (filters.employeeId) params.employeeId = filters.employeeId

      const res = await axios.get(`${API_URL}/attendance/export`, {
        params,
        responseType: 'blob'
      })

      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'attendance-export.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error('Error exporting:', error)
      alert('Failed to export CSV')
    }
  }

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="container">
      <h1>Reports</h1>

      <div className="card">
        <h2>Team Summary</h2>
        {summary && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{summary.totalEmployees}</h3>
              <p>Total Employees</p>
            </div>
            <div className="stat-card">
              <h3>{summary.present}</h3>
              <p>Present</p>
            </div>
            <div className="stat-card">
              <h3>{summary.absent}</h3>
              <p>Absent</p>
            </div>
            <div className="stat-card">
              <h3>{summary.late}</h3>
              <p>Late</p>
            </div>
            <div className="stat-card">
              <h3>{summary.totalHours}</h3>
              <p>Total Hours</p>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Today's Status</h2>
        {todayStatus && (
          <div>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{todayStatus.present}</h3>
                <p>Present</p>
              </div>
              <div className="stat-card">
                <h3>{todayStatus.absent}</h3>
                <p>Absent</p>
              </div>
              <div className="stat-card">
                <h3>{todayStatus.late}</h3>
                <p>Late</p>
              </div>
            </div>
            <table className="table" style={{ marginTop: '20px' }}>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todayStatus.attendance.map((item, index) => (
                  <tr key={index}>
                    <td>{item.employee.employeeId}</td>
                    <td>{item.employee.name}</td>
                    <td>{item.employee.department}</td>
                    <td>{item.checkInTime ? new Date(item.checkInTime).toLocaleString() : 'N/A'}</td>
                    <td>{item.checkOutTime ? new Date(item.checkOutTime).toLocaleString() : 'N/A'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: item.status === 'present' ? '#d4edda' : 
                                       item.status === 'late' ? '#fff3cd' : 
                                       item.status === 'absent' ? '#f8d7da' : '#ffeaa7',
                        color: item.status === 'present' ? '#155724' : 
                               item.status === 'late' ? '#856404' : 
                               item.status === 'absent' ? '#721c24' : '#b8860b'
                      }}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Export to CSV</h2>
        <form style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
          <div className="form-group">
            <label>Employee</label>
            <select
              name="employeeId"
              value={filters.employeeId}
              onChange={handleFilterChange}
              style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px', width: '100%' }}
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.employeeId}>{emp.name} ({emp.employeeId})</option>
              ))}
            </select>
          </div>
        </form>
        <button className="btn btn-success" onClick={handleExport}>
          Export to CSV
        </button>
      </div>
    </div>
  )
}

export default Reports

