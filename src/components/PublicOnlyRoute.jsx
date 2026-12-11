import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'

// Login and sign-up pages: a signed-in user is sent on to the app.
export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) return <p className="text-gray-500">Loading…</p>
  if (user) return <Navigate to="/my-use-cases" replace />
  return <Outlet />
}
