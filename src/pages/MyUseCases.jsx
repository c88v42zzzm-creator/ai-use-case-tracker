import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { deleteUseCase, listMyUseCases } from '../lib/useCases.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'
import StatusBadge from '../components/StatusBadge.jsx'

export default function MyUseCases() {
  const { user } = useAuth()
  const [useCases, setUseCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const { data, error } = await listMyUseCases(user.id)
        if (cancelled) return
        if (error) setLoadError(getUseCaseErrorMessage(error, 'load your use cases'))
        else setUseCases(data)
      } catch {
        if (!cancelled) setLoadError('Could not load your use cases. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user.id])

  async function handleDelete(useCase) {
    if (!window.confirm(`Delete "${useCase.title}"? This cannot be undone.`)) return

    setDeleteError('')
    setDeletingId(useCase.id)
    try {
      const { error } = await deleteUseCase(useCase.id, user.id)
      if (error) {
        setDeleteError(getUseCaseErrorMessage(error, 'delete the use case'))
      } else {
        setUseCases((current) => current.filter((u) => u.id !== useCase.id))
      }
    } catch {
      setDeleteError('Could not delete the use case. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">My use cases</h1>
        <Link
          to="/my-use-cases/new"
          className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700"
        >
          New use case
        </Link>
      </div>

      {deleteError && (
        <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {deleteError}
        </p>
      )}

      {loading && <p className="text-gray-500">Loading…</p>}

      {!loading && loadError && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {loadError}
        </p>
      )}

      {!loading && !loadError && useCases.length === 0 && (
        <p className="text-gray-600">You have no use cases yet. Click “New use case” to add one.</p>
      )}

      <ul className="space-y-4">
        {useCases.map((useCase) => (
          <li key={useCase.id} className="rounded border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-lg font-semibold">{useCase.title}</h2>
              <StatusBadge status={useCase.status} />
            </div>

            <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
              <div>
                <dt className="inline font-medium">AI tool: </dt>
                <dd className="inline">{useCase.ai_tool}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Hours saved per week: </dt>
                <dd className="inline">{useCase.hours_saved_per_week}</dd>
              </div>
            </dl>

            {useCase.manager_comment && (
              <p className="mt-3 rounded bg-gray-50 p-3 text-sm">
                <span className="font-medium">Manager comment: </span>
                {useCase.manager_comment}
              </p>
            )}

            <div className="mt-4 flex gap-3 text-sm">
              <Link
                to={`/my-use-cases/${useCase.id}/edit`}
                className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(useCase)}
                disabled={deletingId === useCase.id}
                className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                {deletingId === useCase.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
