function easeInOutQuad(t: number, b: number, c: number, d: number): number {
  let time = t / (d / 2)
  if (time < 1) {
    return (c / 2) * time * time + b
  }
  time--
  return (-c / 2) * (time * (time - 2) - 1) + b
}

function move(amount: number): void {
  document.documentElement.scrollTop = amount
  document.body.scrollTop = amount
}

function position(): number {
  return document.documentElement.scrollTop || document.body.scrollTop || 0
}

export function scrollTo(to: number, duration = 500, callback?: () => void): void {
  const start = position()
  const change = to - start
  const increment = 20
  let currentTime = 0
  const animateScroll = () => {
    currentTime += increment
    const val = easeInOutQuad(currentTime, start, change, duration)
    move(val)
    if (currentTime < duration) {
      requestAnimationFrame(animateScroll)
    } else if (typeof callback === 'function') {
      callback()
    }
  }
  animateScroll()
}
