import type { Directive, DirectiveBinding } from 'vue'
import './waves.css'

interface WavesOptions {
  type?: 'hit' | 'center'
  color?: string
}

interface WavesHTMLElement extends HTMLElement {
  __wavesHandler__?: (e: MouseEvent) => void
}

function createClickHandler(el: HTMLElement, binding: DirectiveBinding<WavesOptions | undefined>) {
  return (e: MouseEvent) => {
    const customOpts = binding.value || {}
    const type = customOpts.type || 'hit'
    const color = customOpts.color || 'rgba(0, 0, 0, 0.15)'

    el.style.position = 'relative'
    el.style.overflow = 'hidden'
    const rect = el.getBoundingClientRect()
    let ripple = el.querySelector<HTMLSpanElement>('.waves-ripple')
    if (!ripple) {
      ripple = document.createElement('span')
      ripple.className = 'waves-ripple'
      const size = `${Math.max(rect.width, rect.height)}px`
      ripple.style.height = size
      ripple.style.width = size
      el.appendChild(ripple)
    } else {
      ripple.className = 'waves-ripple'
    }

    if (type === 'center') {
      ripple.style.top = `${rect.height / 2 - ripple.offsetHeight / 2}px`
      ripple.style.left = `${rect.width / 2 - ripple.offsetWidth / 2}px`
    } else {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
      const scrollLeft = document.documentElement.scrollLeft || document.body.scrollLeft
      ripple.style.top = `${e.pageY - rect.top - ripple.offsetHeight / 2 - scrollTop}px`
      ripple.style.left = `${e.pageX - rect.left - ripple.offsetWidth / 2 - scrollLeft}px`
    }

    ripple.style.backgroundColor = color
    ripple.className = 'waves-ripple z-active'
  }
}

export const wavesDirective: Directive<WavesHTMLElement, WavesOptions | undefined> = {
  mounted(el, binding) {
    const handler = createClickHandler(el, binding)
    el.__wavesHandler__ = handler
    el.addEventListener('click', handler, false)
  },
  updated(el, binding) {
    if (el.__wavesHandler__) {
      el.removeEventListener('click', el.__wavesHandler__, false)
    }
    const handler = createClickHandler(el, binding)
    el.__wavesHandler__ = handler
    el.addEventListener('click', handler, false)
  },
  unmounted(el) {
    if (el.__wavesHandler__) {
      el.removeEventListener('click', el.__wavesHandler__, false)
      delete el.__wavesHandler__
    }
  }
}

export default wavesDirective
