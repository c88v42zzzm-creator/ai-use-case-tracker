import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { getMyUseCase, updateUseCase } from '../lib/useCases.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'
import UseCaseForm from '../components/UseCaseForm.jsx'

export default function EditUseCase() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [useCase, setUseCase] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const { data, error } = await getMyUseCase(id, user.id)
        if (cancelled) return
        if (error) setLoadError(getUseCaseErrorMessage(error, 'load the use case'))
        else setUseCase(data)
      } catch {
        if (!cancelled) setLoadError('Could not load the use case. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, user.id])

  async function handleSubmit(values) {
    setError('')
    setSubmitting(true)
    try {
      const { error } = await updateUseCase(id, user.id, values)
      if (error) {
        setError(getUseCaseErrorMessage(error, 'save the use case'))
        setSubmitting(false)
        return
      }
      navigate('/my-use-cases')
    } catch {
      setError('Could not save the use case. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Edit use case</h1>

      {loading && <p className="text-gray-500">Loading…</p>}

      {!loading && loadError && (
        <div>
          <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
            {loadError}
          </p>
          <Link to="/my-use-cases" className="text-sm underline">
            Back to my use cases
          </Link>
        </div>
      )}

      {!loading && useCase && (
        <UseCaseForm
          initialValues={{
            title: useCase.title,
            problem: useCase.problem,
            ai_tool: useCase.ai_tool,
            department_id: useCase.department_id ?? '',
            hours_saved_per_week: useCase.hours_saved_per_week,
          }}
          submitLabel="Save changes"
          submittingLabel="Saving…"
          onSubmit={handleSubmit}
          submitting={submitting}
          error={error}
        />
      )}
    </div>
  )
}
