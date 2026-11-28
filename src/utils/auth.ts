import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'

export function getToken(): string | undefined {
  return Cookies.get(TokenKey)
}

export function setToken(token: string, rememberMe = false): string | undefined {
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:'
  return Cookies.set(TokenKey, token, {
    sameSite: 'strict',
    secure: isHttps,
    ...(rememberMe ? { expires: 7 } : {})
  })
}

export function removeToken(): void {
  Cookies.remove(TokenKey)
}

/**
 * Best-effort extraction of roles from a JWT payload (if the backend issues JWTs).
 * Note: This does not replace server-side authorization; it prevents trivial client-side
 * localStorage tampering from unlocking UI routes when a JWT carries role claims.
 */
export function parseRolesFromJwt(token?: string | null): string[] | null {
  if (!token || typeof token !== 'string') return null
  const raw = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim()
  const parts = raw.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded)) as Record<string, unknown>
    const claim = payload.roles ?? payload.rol ?? payload.authorities ?? payload.role
    if (Array.isArray(claim)) {
      const normalized = claim
        .map((item) => (typeof item === 'string' ? item : (item as { authority?: string })?.authority))
        .filter((v): v is string => typeof v === 'string' && v.length > 0)
      return normalized.length > 0 ? normalized : null
    }
    if (typeof claim === 'string' && claim.trim()) {
      return claim
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    }
  } catch {
    return null
  }
  return null
}
