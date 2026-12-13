import { supabase } from './supabase.js'

export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Perplexity', 'Other']
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']

// Returned when a row does not exist or is not the user's own.
const NOT_FOUND = { code: 'NOT_FOUND' }

// Only these columns are ever sent from the form.
// status and manager_comment are deliberately left out: the database sets
// status to Idea, and only a manager can change status or the comment.
function toPayload(values) {
  return {
    title: values.title.trim(),
    problem: values.problem.trim(),
    ai_tool: values.ai_tool,
    department_id: values.department_id || null,
    hours_saved_per_week: Number(values.hours_saved_per_week),
  }
}

// Only my own use cases, newest first. Managers can read everyone's rows in the
// database, so the filter by user_id is needed here.
export function listMyUseCases(userId) {
  return supabase
    .from('use_cases')
    .select('id, title, ai_tool, hours_saved_per_week, status, manager_comment, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
}

export async function getMyUseCase(id, userId) {
  const { data, error } = await supabase
    .from('use_cases')
    .select('id, title, problem, ai_tool, department_id, hours_saved_per_week')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) return { data: null, error }
  if (!data) return { data: null, error: NOT_FOUND }
  return { data, error: null }
}

export function createUseCase(userId, values) {
  return supabase.from('use_cases').insert({ user_id: userId, ...toPayload(values) })
}

export async function updateUseCase(id, userId, values) {
  const { data, error } = await supabase
    .from('use_cases')
    .update(toPayload(values))
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')
  if (error) return { error }
  if (!data || data.length === 0) return { error: NOT_FOUND }
  return { error: null }
}

export async function deleteUseCase(id, userId) {
  const { data, error } = await supabase
    .from('use_cases')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')
  if (error) return { error }
  if (!data || data.length === 0) return { error: NOT_FOUND }
  return { error: null }
}

export function listDepartments() {
  return supabase.from('departments').select('id, name').order('name')
}

// The department saved in my profile (used as the default in the new use case form).
export function getMyDepartmentId(userId) {
  return supabase.from('profiles').select('department_id').eq('id', userId).maybeSingle()
}
