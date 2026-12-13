import { supabase } from './supabase.js'
import { AI_TOOLS, STATUSES, listDepartments } from './useCases.js'

// Dashboard numbers. Each calculation is its own function and returns { data, error }.
// They only read from use_cases (and departments for names). Managers can read every row
// (enforced by the database).
//
// Supabase returns at most 1000 rows per request, so:
// - counts use exact counts (count: 'exact', head: true), which never download rows;
// - sums read the rows page by page until there are no more rows.

const IN_USE = 'In use'

// Reads every row of a query, page by page. `buildQuery` must return a fresh query each time.
async function fetchAllRows(buildQuery) {
  const rows = []
  let from = 0
  const pageSize = 1000

  for (;;) {
    const { data, error } = await buildQuery()
      .order('id') // stable order, so pages never overlap or skip rows
      .range(from, from + pageSize - 1)
    if (error) return { data: null, error }
    if (data.length === 0) break
    rows.push(...data)
    from += data.length
  }

  return { data: rows, error: null }
}

// Exact number of use cases where `column` equals `value`.
async function countWhere(column, value) {
  const { count, error } = await supabase
    .from('use_cases')
    .select('*', { count: 'exact', head: true })
    .eq(column, value)
  if (error) return { count: null, error }
  return { count, error: null }
}

// Avoids long decimals like 12.100000000000001 on screen.
function round2(number) {
  return Math.round(number * 100) / 100
}

// Card 1: total hours saved per week, only use cases with status In use.
export async function getHoursSavedInUse() {
  const { data, error } = await fetchAllRows(() =>
    supabase.from('use_cases').select('id, hours_saved_per_week').eq('status', IN_USE),
  )
  if (error) return { data: null, error }

  const total = data.reduce((sum, row) => sum + Number(row.hours_saved_per_week), 0)
  return { data: round2(total), error: null }
}

// Card 5: average hours saved per week for one use case, only use cases with status In use.
// Total hours divided by the number of In use use cases, both from the same rows.
// With no In use use cases there is no average, so data is null (not 0).
export async function getAverageHoursInUse() {
  const { data, error } = await fetchAllRows(() =>
    supabase.from('use_cases').select('id, hours_saved_per_week').eq('status', IN_USE),
  )
  if (error) return { data: null, error }
  if (data.length === 0) return { data: null, error: null }

  const total = data.reduce((sum, row) => sum + Number(row.hours_saved_per_week), 0)
  return { data: round2(total / data.length), error: null }
}

// Card 2: number of use cases per status (all statuses, including those with 0).
export async function getUseCasesPerStatus() {
  const results = await Promise.all(STATUSES.map((status) => countWhere('status', status)))
  const failed = results.find((r) => r.error)
  if (failed) return { data: null, error: failed.error }

  return {
    data: STATUSES.map((status, i) => ({ label: status, value: results[i].count })),
    error: null,
  }
}

// Card 3: hours saved per week by department, only use cases with status In use.
// Every department is listed (0 if it has none); most hours first.
export async function getHoursSavedByDepartment() {
  const [rowsResult, departmentsResult] = await Promise.all([
    fetchAllRows(() =>
      supabase.from('use_cases').select('id, department_id, hours_saved_per_week').eq('status', IN_USE),
    ),
    listDepartments(),
  ])
  if (rowsResult.error) return { data: null, error: rowsResult.error }
  if (departmentsResult.error) return { data: null, error: departmentsResult.error }

  const hoursByDepartment = new Map(departmentsResult.data.map((d) => [d.id, 0]))
  let withoutDepartment = 0
  let hasWithoutDepartment = false

  for (const row of rowsResult.data) {
    const hours = Number(row.hours_saved_per_week)
    if (row.department_id && hoursByDepartment.has(row.department_id)) {
      hoursByDepartment.set(row.department_id, hoursByDepartment.get(row.department_id) + hours)
    } else {
      withoutDepartment += hours
      hasWithoutDepartment = true
    }
  }

  const list = departmentsResult.data.map((d) => ({
    label: d.name,
    value: round2(hoursByDepartment.get(d.id)),
  }))
  if (hasWithoutDepartment) list.push({ label: 'No department', value: round2(withoutDepartment) })

  list.sort((a, b) => b.value - a.value)
  return { data: list, error: null }
}

// Card 4: number of use cases per AI tool, from most to least used.
export async function getUseCasesPerTool() {
  const results = await Promise.all(AI_TOOLS.map((tool) => countWhere('ai_tool', tool)))
  const failed = results.find((r) => r.error)
  if (failed) return { data: null, error: failed.error }

  const list = AI_TOOLS.map((tool, i) => ({ label: tool, value: results[i].count }))
  list.sort((a, b) => b.value - a.value)
  return { data: list, error: null }
}
