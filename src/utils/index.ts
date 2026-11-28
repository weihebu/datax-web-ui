export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null

  return function (this: unknown, ...args: Parameters<T>) {
    const callNow = immediate && !timeout
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      timeout = null
      if (!immediate) func.apply(this, args)
    }, wait)
    if (callNow) func.apply(this, args)
  }
}

export function parseTime(
  time?: Date | string | number | null,
  cFormat = '{y}-{m}-{d} {h}:{i}:{s}'
): string | null {
  if (!time && time !== 0) return null
  let date: Date
  if (time instanceof Date) {
    date = time
  } else {
    let val = time
    if (typeof val === 'string' && /^[0-9]+$/.test(val)) {
      val = parseInt(val, 10)
    }
    if (typeof val === 'number' && val.toString().length === 10) {
      val = val * 1000
    }
    date = new Date(val)
  }
  if (Number.isNaN(date.getTime())) return null

  const formatObj: Record<string, number> = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  return cFormat.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key: string) => {
    const value = formatObj[key]
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value] ?? ''
    }
    if (result.length > 0 && value < 10) {
      return '0' + value
    }
    return String(value ?? 0)
  })
}
