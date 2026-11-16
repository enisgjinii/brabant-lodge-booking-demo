import { useEffect, useRef } from 'react'
import { gsap } from './gsap'

/** Counts smoothly to a new value (used for the live price). Falls back to a plain value with reduced motion. */
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const current = useRef(value)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = value; el.textContent = format(value); return }
    const state = { v: current.current }
    const tween = gsap.to(state, { v: value, duration: 0.7, ease: 'power3.out', onUpdate: () => { current.current = state.v; el.textContent = format(state.v) } })
    return () => { tween.kill() }
  }, [value, format])
  return <span ref={ref}>{format(value)}</span>
}
