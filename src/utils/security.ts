/**
 * Validate redirect target to prevent open redirects.
 * Only permits relative in-app paths starting with a single `/`.
 */
export function sanitizeRedirect(redirect?: unknown): string {
  if (typeof redirect !== 'string') return '/'
  const trimmed = redirect.trim()
  if (!trimmed.startsWith('/')) return '/'
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return '/'
  if (/[\r\n]/.test(trimmed)) return '/'
  return trimmed
}

/**
 * Redact embedded credentials in JDBC / MongoDB connection strings for safe display in tables.
 * Preserves host/port/database while masking `user:password@` and `password=...` query params.
 */
export function maskJdbcUrl(url?: string | null): string {
  if (!url) return '-'
  return url
    .replace(/(\/\/[^:/@\s]+:)[^@\s]+(@)/g, '$1******$2')
    .replace(/([?&;]password=)[^&;\s]+/gi, '$1******')
}

/**
 * Safely convert backend HTML log remarks (e.g. `<br>` separated scheduler/executor messages)
 * into plain text lines without using `v-html` or executing any scripts/subresource fetches.
 * `DOMParser` parses HTML in an inert document context.
 */
export function extractSafeLogLines(raw?: string | null): string[] {
  if (!raw) return []
  const normalized = String(raw).replace(/<br\s*\/?>/gi, '\n')
  if (typeof DOMParser === 'undefined') {
    return normalized.split('\n')
  }
  const doc = new DOMParser().parseFromString(normalized, 'text/html')
  const text = doc.body.textContent ?? ''
  return text.split('\n')
}
