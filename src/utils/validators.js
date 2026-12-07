const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

/**
 * Extracts and normalizes a GitHub username from raw input, @handle, or github.com URL.
 */
export function normalizeGitHubUsername(raw) {
  if (typeof raw !== 'string') return '';
  let value = raw.trim();
  if (!value) return '';

  // Support full GitHub URLs like https://github.com/octocat or github.com/octocat/repo
  const urlMatch = value.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#\s]+)/i);
  if (urlMatch && urlMatch[1]) {
    value = urlMatch[1];
  }

  return value.replace(/^@+/, '').trim();
}

export function validateGitHubUsername(raw) {
  const cleaned = normalizeGitHubUsername(raw);
  if (!cleaned) {
    return { valid: false, value: '', error: 'Please enter a GitHub username or profile URL.' };
  }
  if (cleaned.length > 39 || !GITHUB_USERNAME_REGEX.test(cleaned) || cleaned.includes('--')) {
    return {
      valid: false,
      value: cleaned,
      error: 'GitHub usernames can only contain letters, numbers, and single hyphens (max 39 characters).',
    };
  }
  return { valid: true, value: cleaned, error: '' };
}

export function validateJobDescription(raw) {
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (text.length < 20) {
    return {
      valid: false,
      value: text,
      error: 'Paste a job description (at least 20 characters) or pick a 1-click sample preset.',
    };
  }
  if (text.length > 8000) {
    return {
      valid: false,
      value: text.slice(0, 8000),
      error: 'Job description must be 8,000 characters or fewer.',
    };
  }
  return { valid: true, value: text, error: '' };
}
