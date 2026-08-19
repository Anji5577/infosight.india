'use client'

import Lenis from 'lenis'
import { useEffect } from 'react'

/**
 * Inertial scrolling.
 *
 * This is the single largest difference in *feel* between a competent site and
 * an award-shortlisted one — every Awwwards site checked (dhk Architects,
 * Studio K95, Revelatio) runs Lenis. Native scroll reads as utilitarian;
 * weighted scroll reads as designed. It costs ~3KB, where the usual
 * GSAP + ScrollTrigger + OGL stack those sites also carry costs well over 100KB.
 *
 * Disabled outright under `prefers-reduced-motion`, where hijacking scroll is
 * actively harmful, and skipped for coarse pointers — touch devices already
 * have platform-native momentum that this would fight.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = window.matchMedia('(pointer: coarse)')
    if (reduced.matches || coarse.matches) return

    const lenis = new Lenis({
      duration: 1.05,
      // Ease-out expo, matching the site's --ease-out-expo curve.
      easing: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      touchMultiplier: 1.6,
    })

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    // In-page anchors must still work; Lenis owns scroll position now.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement)?.closest?.('a[href^="#"]')
      if (!anchor) return
      const id = anchor.getAttribute('href')!.slice(1)
      const target = id && document.getElementById(id)
      if (!target) return
      event.preventDefault()
      lenis.scrollTo(target, { offset: -96 })
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('click', onClick)
      lenis.destroy()
    }
  }, [])

  return null
}
