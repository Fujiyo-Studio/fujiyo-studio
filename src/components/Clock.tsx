import { useEffect, useState } from 'react'

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const p2 = (n: number) => String(n).padStart(2, '0')

export function formatClock(d: Date) {
  let h = d.getHours()
  const ap = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${DAYS[d.getDay()]} ${p2(h)}:${p2(d.getMinutes())}:${p2(d.getSeconds())} ${ap}`
}

export function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return formatClock(now)
}

export const COORDS = '35.3606° N 138.7274° E'

/** Re-renders only itself once a second. */
export function ClockText() {
  return <>{useClock()}</>
}
