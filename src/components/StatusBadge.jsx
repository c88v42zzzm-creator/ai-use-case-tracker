const STYLES = {
  Idea: 'bg-gray-100 text-gray-700',
  Testing: 'bg-yellow-100 text-yellow-800',
  'In use': 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status] ?? STYLES.Idea}`}
    >
      {status}
    </span>
  )
}
