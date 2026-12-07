export class ProofLensError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', status = 500) {
    super(message);
    this.name = 'ProofLensError';
    this.code = code;
    this.status = status;
  }
}

export function formatFriendlyError(error) {
  if (!error) return 'An unexpected error occurred while auditing the GitHub profile.';
  if (typeof error === 'string') return error;
  if (error instanceof ProofLensError) return error.message;
  if (error.name === 'AbortError') return 'The request timed out. Switching to offline fallback or retry shortly.';
  return error.message || 'Unable to reach GitHub or AI services right now.';
}
