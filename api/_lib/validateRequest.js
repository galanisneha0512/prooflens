export function validateAuditPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const username = typeof body.username === 'string' ? body.username.trim().replace(/^@/, '') : '';
  const jobDescription = typeof body.jobDescription === 'string' ? body.jobDescription.trim() : '';

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    return { valid: false, error: 'Invalid GitHub username.' };
  }

  if (jobDescription.length < 20 || jobDescription.length > 8000) {
    return { valid: false, error: 'Job description must be between 20 and 8,000 characters.' };
  }

  return {
    valid: true,
    data: {
      username,
      jobDescription,
      targetRole: typeof body.targetRole === 'string' ? body.targetRole.slice(0, 100) : 'Software Engineering Role',
      repositoriesInspected: Array.isArray(body.repositoriesInspected) ? body.repositoriesInspected.slice(0, 8) : [],
      deterministicSkills: Array.isArray(body.deterministicSkills) ? body.deterministicSkills.slice(0, 20) : [],
      languages: Array.isArray(body.languages) ? body.languages.slice(0, 6) : [],
    },
  };
}
