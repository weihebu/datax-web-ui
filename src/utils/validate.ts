export function isExternal(path: string): boolean {
  return /^(https?:|mailto:|tel:)/.test(path)
}

export function isString(val: unknown): val is string {
  return typeof val === 'string' || val instanceof String
}

export function isArray(arg: unknown): arg is unknown[] {
  return Array.isArray(arg)
}

export function isJSON(str: unknown): boolean {
  if (typeof str !== 'string') return false
  try {
    const obj = JSON.parse(str)
    return typeof obj === 'object' && obj !== null
  } catch {
    return false
  }
}

export function validURL(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Browser-safe POSIX path resolver replacing Node's `path.resolve(base, target)`.
 */
export function resolvePath(basePath: string, routePath: string): string {
  if (isExternal(routePath)) return routePath
  if (isExternal(basePath)) return basePath
  if (routePath.startsWith('/')) return normalizePosixPath(routePath)
  const joined = `${basePath.replace(/\/+$/, '')}/${routePath.replace(/^\/+/, '')}`
  return normalizePosixPath(joined)
}

function normalizePosixPath(raw: string): string {
  const segments = raw.split('/')
  const stack: string[] = []
  for (const seg of segments) {
    if (!seg || seg === '.') continue
    if (seg === '..') {
      stack.pop()
    } else {
      stack.push(seg)
    }
  }
  return '/' + stack.join('/')
}
