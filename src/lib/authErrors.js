// Turns a Supabase auth error into a clear message for the user.
export function getAuthErrorMessage(error) {
  if (!error) return ''

  switch (error.code) {
    case 'invalid_credentials':
      return 'Incorrect email or password.'
    case 'email_not_confirmed':
      return 'Please confirm your email before logging in.'
    case 'user_already_exists':
    case 'email_exists':
      return 'This email is already registered. Try logging in instead.'
    case 'weak_password':
      return 'Password is too weak. Use at least 6 characters.'
    case 'validation_failed':
    case 'email_address_invalid':
      return 'Please enter a valid email address.'
    case 'signup_disabled':
      return 'Sign up is currently disabled.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a moment and try again.'
  }

  // No response from the server (offline, wrong URL, blocked request).
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return 'Could not reach the server. Check your internet connection and try again.'
  }

  return 'Something went wrong. Please try again.'
}
