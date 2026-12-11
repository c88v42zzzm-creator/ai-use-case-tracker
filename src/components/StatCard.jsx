// One dashboard card: title, the number (or a short list), and a short explanation.
// While loading, or if loading failed, it shows that instead of a number, never a fake 0.
export default function StatCard({ title, value, description, loading = false, error = '' }) {
  return (
    <section className="rounded border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-medium text-gray-600">{title}</h2>

      <div className="mt-2">
        {loading && <p className="text-gray-500">Loading…</p>}
        {!loading && error && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {!loading && !error && <div className="text-3xl font-bold">{value}</div>}
      </div>

      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </section>
  )
}
