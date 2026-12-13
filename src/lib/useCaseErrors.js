// Postgres names the broken rule in the error text, for example
// 'violates check constraint "use_cases_ai_tool_check"'. Use it to say which value is wrong.
// If the rule is unknown, show a general message.
function getCheckConstraintMessage(error) {
  const text = `${error.message ?? ''} ${error.details ?? ''}`

  if (text.includes('use_cases_ai_tool_check')) {
    return 'The selected AI tool is not allowed. Please choose another one.'
  }
  if (text.includes('use_cases_hours_saved_per_week_check')) {
    return 'Hours saved per week must be 0 or more.'
  }
  if (text.includes('use_cases_status_check')) {
    return 'The selected status is not allowed. Please choose another one.'
  }
  return 'Please check your values and try again.'
}

// Turns a Supabase / network error into a clear message for the user.
// `action` is a short phrase like "save the use case".
export function getUseCaseErrorMessage(error, action = 'complete this action') {
  if (!error) return ''

  if (error.code === 'NOT_FOUND') {
    return 'This use case was not found. It may have been deleted.'
  }

  // Postgres / PostgREST error codes
  switch (error.code) {
    case '42501':
      return `You do not have permission to ${action}.`
    case '23514':
      return getCheckConstraintMessage(error)
    case '23502':
      return 'Please fill in all required fields.'
    case '23503':
      return 'The selected department does not exist. Please choose another one.'
  }

  const message = String(error.message ?? '').toLowerCase()
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Could not reach the server. Check your internet connection and try again.'
  }

  return `Could not ${action}. Please try again.`
}
