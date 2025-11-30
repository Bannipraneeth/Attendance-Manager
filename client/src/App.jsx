import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getMe } from './store/slices/authSlice'
import Login from './pages/Login'
import Register from './pages/Register'
import EmployeeDashboard from './pages/employee/Dashboard'
import MarkAttendance from './pages/employee/MarkAttendance'
import AttendanceHistory from './pages/employee/AttendanceHistory'
import ManagerDashboard from './pages/manager/Dashboard'
import AllEmployeesAttendance from './pages/manager/AllEmployeesAttendance'
import Reports from './pages/manager/Reports'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, token, user } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token) {
      dispatch(getMe())
    }
  }, [dispatch, token])

  const getDefaultRoute = () => {
    if (user?.role === 'manager') {
      return '/manager/dashboard'
    }
    return '/dashboard'
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to={getDefaultRoute()} />} />
      
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Navigate to={getDefaultRoute()} />
          </PrivateRoute>
        }
      />
      
      {/* Employee Routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <EmployeeDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/mark-attendance"
        element={
          <PrivateRoute>
            <MarkAttendance />
          </PrivateRoute>
        }
      />
      <Route
        path="/attendance-history"
        element={
          <PrivateRoute>
            <AttendanceHistory />
          </PrivateRoute>
        }
      />
      
      {/* Manager Routes */}
      <Route
        path="/manager/dashboard"
        element={
          <PrivateRoute requiredRole="manager">
            <ManagerDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/manager/attendance"
        element={
          <PrivateRoute requiredRole="manager">
            <AllEmployeesAttendance />
          </PrivateRoute>
        }
      />
      <Route
        path="/manager/reports"
        element={
          <PrivateRoute requiredRole="manager">
            <Reports />
          </PrivateRoute>
        }
      />
    </Routes>
  )
}

export default App

