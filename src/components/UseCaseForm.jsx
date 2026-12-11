import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AI_TOOLS, listDepartments } from '../lib/useCases.js'

// Shared by "New use case" and "Edit use case".
// It never shows or sends status or manager comment; employees can only see those.
export default function UseCaseForm({ initialValues, submitLabel, submittingLabel, onSubmit, submitting, error }) {
  const [title, setTitle] = useState(initialValues.title)
  const [problem, setProblem] = useState(initialValues.problem)
  const [aiTool, setAiTool] = useState(initialValues.ai_tool)
  const [departmentId, setDepartmentId] = useState(initialValues.department_id)
  const [hours, setHours] = useState(String(initialValues.hours_saved_per_week))

  const [departments, setDepartments] = useState([])
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [departmentsError, setDepartmentsError] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const { data, error } = await listDepartments()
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

    load()
    return () => {
      cancelled = true
    }
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    setValidationError('')

    if (!title.trim()) return setValidationError('Please enter a title.')
    if (!problem.trim()) return setValidationError('Please describe the problem it solves.')
    if (!aiTool) return setValidationError('Please select an AI tool.')

    const hoursNumber = Number(hours)
    if (hours.trim() === '' || !Number.isFinite(hoursNumber) || hoursNumber < 0) {
      return setValidationError('Hours saved per week must be a number, 0 or more.')
    }

    onSubmit({
      title,
      problem,
      ai_tool: aiTool,
      department_id: departmentId,
      hours_saved_per_week: hoursNumber,
    })
  }

  const message = validationError || error

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="problem" className="mb-1 block text-sm font-medium">
          Problem it solves
        </label>
        <textarea
          id="problem"
          required
          rows={5}
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="ai-tool" className="mb-1 block text-sm font-medium">
          AI tool
        </label>
        <select
          id="ai-tool"
          required
          value={aiTool}
          onChange={(e) => setAiTool(e.target.value)}
          className="w-full rounded border border-gray-300 bg-white px-3 py-2"
        >
          <option value="">Select an AI tool</option>
          {AI_TOOLS.map((tool) => (
            <option key={tool} value={tool}>
              {tool}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="department" className="mb-1 block text-sm font-medium">
          Department
        </label>
        <select
          id="department"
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
        <label htmlFor="hours" className="mb-1 block text-sm font-medium">
          Hours saved per week
        </label>
        <input
          id="hours"
          type="number"
          required
          min="0"
          step="any"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      {message && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
        <Link
          to="/my-use-cases"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
