import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'

function navClass({ isActive }) {
  return `text-sm ${isActive ? 'font-semibold underline' : 'text-gray-600 hover:text-gray-900'}`
}

export default function Header() {
  const { user, isManager } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    const { error } = await supabase.auth.signOut()
    // If the server could not be reached, still sign out on this device.
    if (error) await supabase.auth.signOut({ scope: 'local' })
    setLoggingOut(false)
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-semibold">
            AI Use-Case Tracker
          </Link>
          {user && (
            <nav className="flex items-center gap-4">
              <NavLink to="/my-use-cases" className={navClass}>
                My use cases
              </NavLink>
              {isManager && (
                <>
                  <NavLink to="/review" className={navClass}>
                    Review
                  </NavLink>
                  <NavLink to="/dashboard" className={navClass}>
                    Dashboard
                  </NavLink>
                </>
              )}
            </nav>
          )}
        </div>
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        )}
      </div>
    </header>
  )
}
