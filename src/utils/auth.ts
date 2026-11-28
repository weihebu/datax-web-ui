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

export interface JwtInspectionResult {
  isJwt: boolean
  expired: boolean
  notBeforeValid: boolean
  roles: string[] | null
}

function decodeBase64UrlUtf8(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

/**
 * Inspect a token to determine whether it is a JWT, validate `exp`/`nbf` timestamps,
 * and extract role claims with proper UTF-8 Base64URL decoding.
 */
export function inspectJwtToken(token?: string | null, nowSec = Math.floor(Date.now() / 1000)): JwtInspectionResult {
  if (!token || typeof token !== 'string') {
    return { isJwt: false, expired: false, notBeforeValid: true, roles: null }
  }
  const raw = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim()
  const parts = raw.split('.')
  if (parts.length !== 3) {
    return { isJwt: false, expired: false, notBeforeValid: true, roles: null }
  }
  try {
    const payload = JSON.parse(decodeBase64UrlUtf8(parts[1])) as Record<string, unknown>
    const expired = typeof payload.exp === 'number' && payload.exp <= nowSec
    const notBeforeValid = !(typeof payload.nbf === 'number' && payload.nbf > nowSec + 30)

    let roles: string[] | null = null
    if (!expired && notBeforeValid) {
      const claim = payload.roles ?? payload.rol ?? payload.authorities ?? payload.role
      if (Array.isArray(claim)) {
        const normalized = claim
          .map((item) => (typeof item === 'string' ? item : (item as { authority?: string })?.authority))
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        roles = normalized.length > 0 ? normalized : null
      } else if (typeof claim === 'string' && claim.trim()) {
        const normalized = claim
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
        roles = normalized.length > 0 ? normalized : null
      }
    }
    return { isJwt: true, expired, notBeforeValid, roles }
  } catch {
    return { isJwt: false, expired: false, notBeforeValid: true, roles: null }
  }
}

export function parseRolesFromJwt(token?: string | null, nowSec?: number): string[] | null {
  const result = inspectJwtToken(token, nowSec)
  return result.roles
}
