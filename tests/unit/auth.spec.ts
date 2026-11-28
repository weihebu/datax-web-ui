import { describe, expect, it } from 'vitest'
import { inspectJwtToken, parseRolesFromJwt } from '@/utils/auth'

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function createJwt(payload: Record<string, unknown>): string {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = toBase64Url(JSON.stringify(payload))
  return `${header}.${body}.signature`
}

describe('auth JWT utilities', () => {
  const fixedNow = 1_700_000_000

  it('extracts roles from valid JWT with array or comma-separated role claims', () => {
    const tokenArray = createJwt({ roles: ['ROLE_ADMIN'], exp: fixedNow + 3600 })
    expect(inspectJwtToken(tokenArray, fixedNow)).toEqual({
      isJwt: true,
      expired: false,
      notBeforeValid: true,
      roles: ['ROLE_ADMIN']
    })

    const tokenCsv = createJwt({ rol: 'ROLE_USER, ROLE_AUDITOR', exp: fixedNow + 600 })
    expect(parseRolesFromJwt(`Bearer ${tokenCsv}`, fixedNow)).toEqual(['ROLE_USER', 'ROLE_AUDITOR'])

    const tokenAuthorities = createJwt({
      authorities: [{ authority: 'ROLE_ADMIN' }],
      exp: fixedNow + 600
    })
    expect(parseRolesFromJwt(tokenAuthorities, fixedNow)).toEqual(['ROLE_ADMIN'])
  })

  it('decodes UTF-8 non-ASCII claims without corruption', () => {
    const token = createJwt({
      sub: '管理员',
      roles: ['ROLE_ADMIN', '数据开发'],
      exp: fixedNow + 600
    })
    expect(parseRolesFromJwt(token, fixedNow)).toEqual(['ROLE_ADMIN', '数据开发'])
  })

  it('marks expired JWTs and refuses to return roles', () => {
    const expiredToken = createJwt({ roles: ['ROLE_ADMIN'], exp: fixedNow - 1 })
    expect(inspectJwtToken(expiredToken, fixedNow)).toEqual({
      isJwt: true,
      expired: true,
      notBeforeValid: true,
      roles: null
    })
    expect(parseRolesFromJwt(expiredToken, fixedNow)).toBeNull()
  })

  it('rejects JWTs whose nbf timestamp is in the future beyond clock skew', () => {
    const futureToken = createJwt({ roles: ['ROLE_ADMIN'], nbf: fixedNow + 120 })
    expect(inspectJwtToken(futureToken, fixedNow)).toEqual({
      isJwt: true,
      expired: false,
      notBeforeValid: false,
      roles: null
    })
  })

  it('handles non-JWT opaque tokens and malformed inputs safely', () => {
    expect(inspectJwtToken('opaque-session-token', fixedNow)).toEqual({
      isJwt: false,
      expired: false,
      notBeforeValid: true,
      roles: null
    })
    expect(inspectJwtToken('not.valid-base64!.sig', fixedNow)).toEqual({
      isJwt: false,
      expired: false,
      notBeforeValid: true,
      roles: null
    })
    expect(inspectJwtToken(null, fixedNow).isJwt).toBe(false)
  })
})
