import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { createUseCase, getMyDepartmentId } from '../lib/useCases.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'
import UseCaseForm from '../components/UseCaseForm.jsx'

export default function NewUseCase() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // The department from my profile is pre-selected. If it cannot be loaded,
  // the form simply starts with no department selected.
  const [defaultDepartmentId, setDefaultDepartmentId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      let departmentId = ''
      try {
        const { data } = await getMyDepartmentId(user.id)
        departmentId = data?.department_id ?? ''
      } catch {
        // keep the empty default
      }
      if (!cancelled) setDefaultDepartmentId(departmentId)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user.id])

  async function handleSubmit(values) {
    setError('')
    setSubmitting(true)
    try {
      const { error } = await createUseCase(user.id, values)
      if (error) {
        setError(getUseCaseErrorMessage(error, 'create the use case'))
        setSubmitting(false)
        return
      }
      navigate('/my-use-cases')
    } catch {
      setError('Could not create the use case. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">New use case</h1>
      {defaultDepartmentId === null ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <UseCaseForm
          initialValues={{
            title: '',
            problem: '',
            ai_tool: '',
            department_id: defaultDepartmentId,
            hours_saved_per_week: 0,
          }}
          submitLabel="Create use case"
          submittingLabel="Creating…"
          onSubmit={handleSubmit}
          submitting={submitting}
          error={error}
        />
      )}
    </div>
  )
}
