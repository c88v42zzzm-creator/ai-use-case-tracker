import { supabase } from './supabase.js'

// All use cases from all employees, newest first.
// Only managers can read other people's rows (enforced by the database).
// The author name comes from profiles and the department name from departments.
export function listAllUseCases() {
  return supabase
    .from('use_cases')
    .select(
      'id, title, problem, ai_tool, hours_saved_per_week, status, manager_comment, created_at, department_id, profiles(full_name), departments(name)',
    )
    .order('created_at', { ascending: false })
}

// Saves a review. Only status and manager_comment are sent, nothing else.
export async function saveReview(id, { status, manager_comment }) {
  const { data, error } = await supabase
    .from('use_cases')
    .update({ status, manager_comment: manager_comment.trim() || null })
    .eq('id', id)
    .select('id, status, manager_comment')

  if (error) return { data: null, error }
  if (!data || data.length === 0) return { data: null, error: { code: 'NOT_FOUND' } }
  return { data: data[0], error: null }
}
