import { Navigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'

// "/" sends you to the app if you are signed in, otherwise to the login page.
export default function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <p className="text-gray-500">Loading…</p>
  return <Navigate to={user ? '/my-use-cases' : '/login'} replace />
}
