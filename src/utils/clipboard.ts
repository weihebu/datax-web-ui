import { ElMessage } from 'element-plus'

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      textarea.style.pointerEvents = 'none'
      document.body.appendChild(textarea)
      textarea.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (!ok) throw new Error('execCommand copy failed')
    }
    ElMessage({
      message: '复制成功',
      type: 'success',
      duration: 1500
    })
    return true
  } catch {
    ElMessage({
      message: '复制失败，请手动复制',
      type: 'error'
    })
    return false
  }
}

export default copyToClipboard
