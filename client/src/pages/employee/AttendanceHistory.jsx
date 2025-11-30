import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const AttendanceHistory = () => {
  const { user } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [attendance, setAttendance] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedDate, setSelectedDate] = useState(new Date())

  useEffect(() => {
    if (user?.role !== 'employee') {
      navigate('/manager/dashboard')
      return
    }
    fetchData()
  }, [user, navigate, selectedMonth, selectedYear])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [historyRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/attendance/my-history`, {
          params: { month: selectedMonth, year: selectedYear }
        }),
        axios.get(`${API_URL}/attendance/my-summary`, {
          params: { month: selectedMonth, year: selectedYear }
        })
      ])
      setAttendance(historyRes.data)
      setSummary(summaryRes.data)
    } catch (error) {
      console.error('Error fetching attendance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDateStatus = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    const record = attendance.find(a => {
      const recordDate = new Date(a.date).toISOString().split('T')[0]
      return recordDate === dateStr
    })
    return record?.status || 'absent'
  }

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const status = getDateStatus(date)
      return `calendar-tile-${status}`
    }
  }

  const handleDateClick = (date) => {
    setSelectedDate(date)
  }

  const selectedDateRecord = attendance.find(a => {
    const recordDate = new Date(a.date).toISOString().split('T')[0]
    const selectedDateStr = selectedDate.toISOString().split('T')[0]
    return recordDate === selectedDateStr
  })

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="container">
      <h1>My Attendance History</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <label>Month:</label>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          style={{ padding: '8px', borderRadius: '5px' }}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
            <option key={month} value={month}>{month}</option>
          ))}
        </select>
        <label>Year:</label>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          style={{ padding: '8px', borderRadius: '5px' }}
        >
          {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      </div>

      {summary && (
        <div className="stats-grid">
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div className="card">
          <h2>Calendar View</h2>
          <style>{`
            .calendar-tile-present {
              background-color: #d4edda !important;
              color: #155724 !important;
            }
            .calendar-tile-absent {
              background-color: #f8d7da !important;
              color: #721c24 !important;
            }
            .calendar-tile-late {
              background-color: #fff3cd !important;
              color: #856404 !important;
            }
            .calendar-tile-half-day {
              background-color: #ffeaa7 !important;
              color: #b8860b !important;
            }
          `}</style>
          <Calendar
            onChange={handleDateClick}
            value={selectedDate}
            tileClassName={tileClassName}
          />
          <div style={{ marginTop: '15px', fontSize: '14px' }}>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <span><span style={{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: '#d4edda', marginRight: '5px' }}></span>Present</span>
              <span><span style={{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: '#f8d7da', marginRight: '5px' }}></span>Absent</span>
              <span><span style={{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: '#fff3cd', marginRight: '5px' }}></span>Late</span>
              <span><span style={{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: '#ffeaa7', marginRight: '5px' }}></span>Half Day</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Date Details</h2>
          {selectedDateRecord ? (
            <div>
              <p><strong>Date:</strong> {new Date(selectedDateRecord.date).toLocaleDateString()}</p>
              <p><strong>Status:</strong> 
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  marginLeft: '10px',
                  backgroundColor: selectedDateRecord.status === 'present' ? '#d4edda' : 
                                 selectedDateRecord.status === 'late' ? '#fff3cd' : 
                                 selectedDateRecord.status === 'absent' ? '#f8d7da' : '#ffeaa7',
                  color: selectedDateRecord.status === 'present' ? '#155724' : 
                         selectedDateRecord.status === 'late' ? '#856404' : 
                         selectedDateRecord.status === 'absent' ? '#721c24' : '#b8860b'
                }}>
                  {selectedDateRecord.status}
                </span>
              </p>
              {selectedDateRecord.checkInTime && (
                <p><strong>Check In:</strong> {new Date(selectedDateRecord.checkInTime).toLocaleString()}</p>
              )}
              {selectedDateRecord.checkOutTime && (
                <p><strong>Check Out:</strong> {new Date(selectedDateRecord.checkOutTime).toLocaleString()}</p>
              )}
              <p><strong>Total Hours:</strong> {selectedDateRecord.totalHours || 0}</p>
            </div>
          ) : (
            <p>No attendance record for this date</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Attendance Table</h2>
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
            {attendance.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center' }}>No attendance records found</td>
              </tr>
            ) : (
              attendance.map((record) => (
                <tr key={record._id}>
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
    </div>
  )
}

export default AttendanceHistory

