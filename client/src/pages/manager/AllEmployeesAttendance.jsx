import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const AllEmployeesAttendance = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [attendance, setAttendance] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: '',
    status: ''
  })

  useEffect(() => {
    if (user?.role !== 'manager') {
      navigate('/dashboard')
      return
    }
    fetchEmployees()
    fetchAttendance()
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

  const fetchAttendance = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.startDate) params.startDate = filters.startDate
      if (filters.endDate) params.endDate = filters.endDate
      if (filters.employeeId) params.employeeId = filters.employeeId
      if (filters.status) params.status = filters.status

      const res = await axios.get(`${API_URL}/attendance/all`, { params })
      setAttendance(res.data)
    } catch (error) {
      console.error('Error fetching attendance:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  const handleFilterSubmit = (e) => {
    e.preventDefault()
    fetchAttendance()
  }

  const handleReset = () => {
    setFilters({
      startDate: '',
      endDate: '',
      employeeId: '',
      status: ''
    })
    setTimeout(() => fetchAttendance(), 100)
  }

  return (
    <div className="container">
      <h1>All Employees Attendance</h1>

      <div className="card">
        <h2>Filters</h2>
        <form onSubmit={handleFilterSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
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
          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px', width: '100%' }}
            >
              <option value="">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="half-day">Half Day</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">Filter</button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>Reset</button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="card">
          <h2>Attendance Records</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center' }}>No attendance records found</td>
                </tr>
              ) : (
                attendance.map((record) => (
                  <tr key={record._id}>
                    <td>{record.userId.employeeId}</td>
                    <td>{record.userId.name}</td>
                    <td>{record.userId.department}</td>
                    <td>{new Date(record.date).toLocaleDateString()}</td>
                    <td>{record.checkInTime ? new Date(record.checkInTime).toLocaleString() : 'N/A'}</td>
                    <td>{record.checkOutTime ? new Date(record.checkOutTime).toLocaleString() : 'N/A'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: record.status === 'present' ? '#d4edda' : 
                                       record.status === 'late' ? '#fff3cd' : 
                                       record.status === 'absent' ? '#f8d7da' : '#ffeaa7',
                        color: record.status === 'present' ? '#155724' : 
                               record.status === 'late' ? '#856404' : 
                               record.status === 'absent' ? '#721c24' : '#b8860b'
                      }}>
                        {record.status}
                      </span>
                    </td>
                    <td>{record.totalHours || 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AllEmployeesAttendance

