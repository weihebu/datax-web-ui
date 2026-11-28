import { describe, expect, it } from 'vitest'
import { extractSafeLogLines, maskJdbcUrl, sanitizeRedirect } from '@/utils/security'

describe('security utilities', () => {
  describe('sanitizeRedirect', () => {
    it('allows valid in-app relative paths', () => {
      expect(sanitizeRedirect('/datax/job/jobInfo')).toBe('/datax/job/jobInfo')
      expect(sanitizeRedirect('/datax/log/jobLog?jobId=42')).toBe('/datax/log/jobLog?jobId=42')
      expect(sanitizeRedirect('  /dashboard  ')).toBe('/dashboard')
    })

    it('rejects external URLs, protocol-relative URLs, backslashes, and CRLF', () => {
      expect(sanitizeRedirect('https://evil.example.com/phish')).toBe('/')
      expect(sanitizeRedirect('//evil.example.com')).toBe('/')
      expect(sanitizeRedirect('/\\evil.example.com')).toBe('/')
      expect(sanitizeRedirect('javascript:alert(1)')).toBe('/')
      expect(sanitizeRedirect('/ok\r\nSet-Cookie: evil=1')).toBe('/')
      expect(sanitizeRedirect(undefined)).toBe('/')
      expect(sanitizeRedirect(null)).toBe('/')
      expect(sanitizeRedirect(123)).toBe('/')
    })
  })

  describe('maskJdbcUrl', () => {
    it('masks embedded userinfo passwords and query password parameters', () => {
      expect(maskJdbcUrl('mongodb://admin:s3cr3t!@10.0.0.1:27017/mydb')).toBe(
        'mongodb://admin:******@10.0.0.1:27017/mydb'
      )
      expect(
        maskJdbcUrl('jdbc:mysql://10.0.0.1:3306/datax?user=root&password=myPassword123&useSSL=false')
      ).toBe('jdbc:mysql://10.0.0.1:3306/datax?user=root&password=******&useSSL=false')
      expect(
        maskJdbcUrl('jdbc:sqlserver://10.0.0.1:1433;databaseName=test;Password=TopSecret;encrypt=true')
      ).toBe('jdbc:sqlserver://10.0.0.1:1433;databaseName=test;Password=******;encrypt=true')
    })

    it('returns dash for empty input and leaves credential-free URLs untouched', () => {
      expect(maskJdbcUrl('')).toBe('-')
      expect(maskJdbcUrl(null)).toBe('-')
      expect(maskJdbcUrl('jdbc:mysql://127.0.0.1:3306/datax_web')).toBe(
        'jdbc:mysql://127.0.0.1:3306/datax_web'
      )
    })
  })

  describe('extractSafeLogLines', () => {
    it('converts <br> breaks into plain text lines', () => {
      expect(extractSafeLogLines('line 1<br>line 2<br/>line 3<BR />line 4')).toEqual([
        'line 1',
        'line 2',
        'line 3',
        'line 4'
      ])
    })

    it('strips HTML tags and neutralizes script/event-handler XSS payloads', () => {
      const payload =
        '<b>调度成功</b><br><img src=x onerror=alert(1)>ok<script>window.__xss=true</script>'
      const lines = extractSafeLogLines(payload)
      expect(lines[0]).toBe('调度成功')
      expect(lines[1]).not.toContain('<img')
      expect(lines[1]).not.toContain('onerror')
      expect((window as unknown as Record<string, unknown>).__xss).toBeUndefined()
    })

    it('returns empty array for empty or nullish input', () => {
      expect(extractSafeLogLines('')).toEqual([])
      expect(extractSafeLogLines(null)).toEqual([])
      expect(extractSafeLogLines(undefined)).toEqual([])
    })
  })
})
