import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase.js'
import { getAuthErrorMessage } from '../lib/authErrors.js'

export default function Signup() {
  const [fullName, setFullName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [departments, setDepartments] = useState([])
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [departmentsError, setDepartmentsError] = useState('')

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadDepartments() {
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('id, name')
          .order('name')
        if (cancelled) return
        if (error) {
          setDepartmentsError('Could not load departments. Please refresh the page and try again.')
        } else {
          setDepartments(data)
        }
      } catch {
        if (!cancelled) {
          setDepartmentsError('Could not load departments. Please refresh the page and try again.')
        }
      } finally {
        if (!cancelled) setDepartmentsLoading(false)
      }
    }

    loadDepartments()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName.trim(), department_id: departmentId } },
      })

      if (error) {
        setError(getAuthErrorMessage(error))
      } else if (data.user && data.user.identities?.length === 0) {
        // Supabase hides whether an email exists; an empty identities list means it does.
        setError('This email is already registered. Try logging in instead.')
      } else if (!data.session) {
        // Email confirmation is turned on: no session until the link is clicked.
        setNeedsConfirmation(true)
      }
      // With a session, the auth listener updates and the route redirects.
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (needsConfirmation) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="mb-4 text-2xl font-bold">Check your email</h1>
        <p className="mb-4 text-sm text-gray-700">
          We sent a confirmation link to {email}. Open it to confirm your account, then log in.
        </p>
        <Link to="/login" className="text-sm underline">
          Go to log in
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl font-bold">Sign up</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="full-name" className="mb-1 block text-sm font-medium">
            Full name
          </label>
          <input
            id="full-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="department" className="mb-1 block text-sm font-medium">
            Department
          </label>
          <select
            id="department"
            required
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            disabled={departmentsLoading || !!departmentsError}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 disabled:bg-gray-100"
          >
            <option value="">
              {departmentsLoading ? 'Loading departments…' : 'Select a department'}
            </option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          {departmentsError && (
            <p role="alert" className="mt-1 text-sm text-red-700">
              {departmentsError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
          <p className="mt-1 text-xs text-gray-500">At least 6 characters.</p>
        </div>

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || departmentsLoading || !!departmentsError}
          className="w-full rounded bg-gray-900 px-3 py-2 text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
