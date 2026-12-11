import { useEffect, useState } from 'react'
import { STATUSES, listDepartments } from '../lib/useCases.js'
import { listAllUseCases } from '../lib/review.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'
import ReviewCard from '../components/ReviewCard.jsx'

export default function Review() {
  const [useCases, setUseCases] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [statusFilter, setStatusFilter] = useState('All')
  const [departmentFilter, setDepartmentFilter] = useState('All')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [useCasesResult, departmentsResult] = await Promise.all([
          listAllUseCases(),
          listDepartments(),
        ])
        if (cancelled) return
        if (useCasesResult.error) {
          setLoadError(getUseCaseErrorMessage(useCasesResult.error, 'load the use cases'))
        } else {
          setUseCases(useCasesResult.data)
        }
        if (departmentsResult.error) {
          setLoadError(getUseCaseErrorMessage(departmentsResult.error, 'load the departments'))
        } else {
          setDepartments(departmentsResult.data)
        }
      } catch {
        if (!cancelled) setLoadError('Could not load the use cases. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  // Keep the list in sync after a review is saved.
  function handleSaved(saved) {
    setUseCases((current) =>
      current.map((u) =>
        u.id === saved.id
          ? { ...u, status: saved.status, manager_comment: saved.manager_comment }
          : u,
      ),
    )
  }

  const visible = useCases.filter(
    (u) =>
      (statusFilter === 'All' || u.status === statusFilter) &&
      (departmentFilter === 'All' || u.department_id === departmentFilter),
  )

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Review</h1>

      <div className="mb-6 flex flex-wrap gap-4">
        <div>
          <label htmlFor="status-filter" className="mb-1 block text-sm font-medium">
            Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="department-filter" className="mb-1 block text-sm font-medium">
            Department
          </label>
          <select
            id="department-filter"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-gray-500">Loading…</p>}

      {!loading && loadError && (
        <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {loadError}
        </p>
      )}

      {!loading && !loadError && useCases.length === 0 && (
        <p className="text-gray-600">There are no use cases yet.</p>
      )}

      {!loading && !loadError && useCases.length > 0 && visible.length === 0 && (
        <p className="text-gray-600">No use cases match these filters.</p>
      )}

      <ul className="space-y-4">
        {visible.map((useCase) => (
          <ReviewCard key={useCase.id} useCase={useCase} onSaved={handleSaved} />
        ))}
      </ul>
    </div>
  )
}
