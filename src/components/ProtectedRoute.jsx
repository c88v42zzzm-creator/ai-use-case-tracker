import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'

// Pages inside this route need a signed-in user.
// This only controls what the screen shows; the real protection is in the database (RLS).
export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <p className="text-gray-500">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
