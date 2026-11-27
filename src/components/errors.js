// Turns an API error (shape from the contract: { code, message }) into a friendly message.
// Decide what to show from error.code, never by matching message text.
export function getErrorMessage(error) {
  if (!error) return "Something went wrong. Try again.";
  switch (error.code) {
    case "PERMISSION_DENIED":
      return "You don't have permission to do this.";
    case "RATE_LIMITED":
      return "Too many requests. Wait a moment and try again.";
    case "INTERNAL_ERROR":
      return "The server had a problem. Try again in a moment.";
    default:
  }
  if (error.code && error.message) return error.message;
  if (error.message === "Network Error") {
    return "Can't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Try again.";
}
