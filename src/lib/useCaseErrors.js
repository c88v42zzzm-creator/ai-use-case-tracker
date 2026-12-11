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
      return 'Please check your values. Hours saved per week must be 0 or more.'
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
