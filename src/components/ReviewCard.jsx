import { useState } from 'react'
import { STATUSES } from '../lib/useCases.js'
import { saveReview } from '../lib/review.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'
import StatusBadge from './StatusBadge.jsx'

const MAX_COMMENT_LENGTH = 500

export default function ReviewCard({ useCase, onSaved }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const changed =
    status !== useCase.status || comment.trim() !== (useCase.manager_comment ?? '')

  function edit(setter) {
    return (event) => {
      setter(event.target.value)
      setSaved(false)
    }
  }

  async function handleSave() {
    setError('')
    setSaved(false)
    setSaving(true)
    try {
      const { data, error } = await saveReview(useCase.id, { status, manager_comment: comment })
      if (error) {
        setError(getUseCaseErrorMessage(error, 'save this review'))
      } else {
        onSaved(data)
        setComment(data.manager_comment ?? '')
        setSaved(true)
      }
    } catch {
      setError('Could not save this review. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="rounded border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{useCase.title}</h2>
        <StatusBadge status={useCase.status} />
      </div>

      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{useCase.problem}</p>

      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
        <div>
          <dt className="inline font-medium">Author: </dt>
          <dd className="inline">{useCase.profiles?.full_name || 'Unknown'}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Department: </dt>
          <dd className="inline">{useCase.departments?.name || 'None'}</dd>
        </div>
        <div>
          <dt className="inline font-medium">AI tool: </dt>
          <dd className="inline">{useCase.ai_tool}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Hours saved per week: </dt>
          <dd className="inline">{useCase.hours_saved_per_week}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
        <div>
          <label htmlFor={`status-${useCase.id}`} className="mb-1 block text-sm font-medium">
            Status
          </label>
          <select
            id={`status-${useCase.id}`}
            value={status}
            onChange={edit(setStatus)}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`comment-${useCase.id}`} className="mb-1 block text-sm font-medium">
            Manager comment
          </label>
          <textarea
            id={`comment-${useCase.id}`}
            rows={2}
            maxLength={MAX_COMMENT_LENGTH}
            value={comment}
            onChange={edit(setComment)}
            placeholder="Add a short comment"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">
            {comment.length}/{MAX_COMMENT_LENGTH}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !changed}
            className="rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          {saved && (
            <p role="status" className="text-sm text-green-700">
              Saved.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}
