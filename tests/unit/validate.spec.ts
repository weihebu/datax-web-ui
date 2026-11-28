import { describe, expect, it } from 'vitest'
import { isExternal, isJSON, resolvePath, validURL } from '@/utils/validate'

describe('validate utilities', () => {
  describe('isExternal', () => {
    it('detects http, https, mailto, and tel links', () => {
      expect(isExternal('https://github.com/weihebu/datax-web-ui')).toBe(true)
      expect(isExternal('http://localhost:9527')).toBe(true)
      expect(isExternal('mailto:ops@example.com')).toBe(true)
      expect(isExternal('tel:+123456789')).toBe(true)
      expect(isExternal('/datax/job/jobInfo')).toBe(false)
      expect(isExternal('javascript:alert(1)')).toBe(false)
    })
  })

  describe('isJSON', () => {
    it('accepts valid JSON objects and arrays and rejects primitives or invalid strings', () => {
      expect(isJSON('{"job":{"content":[]}}')).toBe(true)
      expect(isJSON('[1, 2, 3]')).toBe(true)
      expect(isJSON('null')).toBe(false)
      expect(isJSON('123')).toBe(false)
      expect(isJSON('{invalid}')).toBe(false)
      expect(isJSON(null)).toBe(false)
    })
  })

  describe('validURL', () => {
    it('only accepts http and https URLs', () => {
      expect(validURL('https://example.com/api')).toBe(true)
      expect(validURL('http://127.0.0.1:8080/health')).toBe(true)
      expect(validURL('javascript:alert(1)')).toBe(false)
      expect(validURL('ftp://example.com/file')).toBe(false)
      expect(validURL('not a url')).toBe(false)
    })
  })

  describe('resolvePath', () => {
    it('resolves relative and absolute POSIX paths safely', () => {
      expect(resolvePath('/datax/job', 'jobInfo')).toBe('/datax/job/jobInfo')
      expect(resolvePath('/datax/job/', '/dashboard')).toBe('/dashboard')
      expect(resolvePath('/datax/job', '../log/jobLog')).toBe('/datax/log/jobLog')
      expect(resolvePath('/datax/job', 'https://example.com')).toBe('https://example.com')
    })
  })
})
