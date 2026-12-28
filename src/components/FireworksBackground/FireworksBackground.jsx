import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { newYear } from '../../data/promo.js'
import { runFireworks } from './fireworks.js'
import './fireworks.css'

/**
 * Site-wide ambient fireworks. A single fixed, screen-blended canvas behind the
 * UI on every page — festive glow, never in the way (pointer-events: none).
 * Off for reduced-motion visitors and when newYear.enabled is false.
 */
export default function FireworksBackground() {
  const reduce = useReducedMotion()
  const ref = useRef(null)

  useEffect(() => {
    if (!newYear.enabled || reduce) return
    const canvas = ref.current
    if (!canvas) return
    return runFireworks(canvas)
  }, [reduce])

  if (!newYear.enabled || reduce) return null
  return <canvas ref={ref} className="fx-bg" aria-hidden="true" />
}
