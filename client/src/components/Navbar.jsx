import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../store/slices/authSlice'

const Navbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div>
        <Link to={user?.role === 'manager' ? '/manager/dashboard' : '/dashboard'}>
          Employee Attendance System
        </Link>
      </div>
      <div className="navbar-right">
        {user?.role === 'employee' ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/mark-attendance">Mark Attendance</Link>
            <Link to="/attendance-history">My History</Link>
          </>
        ) : (
          <>
            <Link to="/manager/dashboard">Dashboard</Link>
            <Link to="/manager/attendance">All Attendance</Link>
            <Link to="/manager/reports">Reports</Link>
          </>
        )}
        <span>Welcome, {user?.name}</span>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar

