import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from './Navbar'

const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  if (requiredRole && user?.role !== requiredRole) {
    // Redirect employees to their dashboard, managers to manager dashboard
    if (user?.role === 'employee') {
      return <Navigate to="/dashboard" />
    }
    return <Navigate to="/manager/dashboard" />
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  )
}

export default PrivateRoute

