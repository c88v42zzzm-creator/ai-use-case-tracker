import { useEffect, useState } from 'react'
import StatCard from '../components/StatCard.jsx'
import {
  getAverageHoursInUse,
  getHoursSavedByDepartment,
  getHoursSavedInUse,
  getUseCasesPerStatus,
  getUseCasesPerTool,
} from '../lib/dashboard.js'
import { getUseCaseErrorMessage } from '../lib/useCaseErrors.js'

// Runs one dashboard calculation. Each card loads on its own, so one failure
// does not hide the other cards.
function useCardData(fetchData) {
  const [state, setState] = useState({ data: null, loading: true, error: '' })

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const { data, error } = await fetchData()
        if (cancelled) return
        if (error) {
          setState({ data: null, loading: false, error: getUseCaseErrorMessage(error, 'load this card') })
        } else {
          setState({ data, loading: false, error: '' })
        }
      } catch {
        if (!cancelled) {
          setState({ data: null, loading: false, error: 'Could not load this card. Please try again.' })
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [fetchData])

  return state
}

// A short list of "label: number" lines, used inside a card.
function StatList({ items }) {
  return (
    <ul className="space-y-1 text-base font-normal">
      {items.map((item) => (
        <li key={item.label} className="flex justify-between gap-4">
          <span>{item.label}</span>
          <span className="font-semibold">{item.value}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Dashboard() {
  const hours = useCardData(getHoursSavedInUse)
  const perStatus = useCardData(getUseCasesPerStatus)
  const perDepartment = useCardData(getHoursSavedByDepartment)
  const perTool = useCardData(getUseCasesPerTool)
  const average = useCardData(getAverageHoursInUse)

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          title="Total hours saved per week"
          value={hours.data}
          loading={hours.loading}
          error={hours.error}
          description="Hours saved per week, counting only use cases with status In use."
        />
        <StatCard
          title="Use cases per status"
          value={perStatus.data && <StatList items={perStatus.data} />}
          loading={perStatus.loading}
          error={perStatus.error}
          description="All use cases, grouped by status."
        />
        <StatCard
          title="Hours saved per week by department"
          value={perDepartment.data && <StatList items={perDepartment.data} />}
          loading={perDepartment.loading}
          error={perDepartment.error}
          description="Hours saved per week by department, counting only use cases with status In use."
        />
        <StatCard
          title="Most used AI tools"
          value={perTool.data && <StatList items={perTool.data} />}
          loading={perTool.loading}
          error={perTool.error}
          description="Use cases per AI tool, from most to least used."
        />
        <StatCard
          title="Average hours per In use case"
          value={average.loading || average.error ? null : (average.data ?? 'No data yet')}
          loading={average.loading}
          error={average.error}
          description="Average hours saved per week for one use case, counting only use cases with status In use."
        />
      </div>
    </div>
  )
}
