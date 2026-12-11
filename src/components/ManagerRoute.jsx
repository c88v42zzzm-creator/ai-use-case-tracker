import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'

// Pages inside this route are for managers. Everyone else goes back to My use cases.
// This only controls what the screen shows; the real protection is in the database (RLS).
export default function ManagerRoute() {
  const { isManager, roleLoading } = useAuth()

  if (roleLoading) return <p className="text-gray-500">Loading…</p>
  if (!isManager) return <Navigate to="/my-use-cases" replace />
  return <Outlet />
}
