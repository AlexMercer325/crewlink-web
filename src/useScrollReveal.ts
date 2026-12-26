import { onMounted, onUnmounted } from 'vue'
import './reveal.css'

const targets = [
  '.connections > p', '.brands .brand', '.section-heading',
  '.steps > button', '.mobile-description', '.feature-layout > .preview-stage',
  '.cards > article', '.questions > details', '.banner > h2', '.banner > button',
]

export function useScrollReveal() {
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const main = document.querySelector('main')
    if (!main || !('IntersectionObserver' in window)) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const anchor = document.getElementById(location.hash.slice(1))

    observer = new IntersectionObserver(entries => {
      // Only stagger siblings arriving together. A single card on mobile starts immediately.
      const groups = new Map<Element | null, number>()
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target as HTMLElement
        observer?.unobserve(el)
        if (reduced.matches || el.matches(':focus-within')) continue

        const index = groups.get(el.parentElement) ?? 0
        groups.set(el.parentElement, index + 1)
        const gap = el.classList.contains('brand') ? 36 : 65
        el.style.setProperty('--reveal-delay', Math.min(index * gap, 260) + 'ms')
        el.classList.add('scroll-enter')
        const finish = (event: AnimationEvent) => {
          if (event.target !== el || event.animationName !== 'crewlink-enter') return
          el.classList.remove('scroll-enter')
          el.style.removeProperty('--reveal-delay')
          el.removeEventListener('animationend', finish)
          el.removeEventListener('animationcancel', finish)
        }
        el.addEventListener('animationend', finish)
        el.addEventListener('animationcancel', finish)
      }
    }, { rootMargin: '0px 0px 8px' })

    // Leave the initial viewport and direct section links fully visible.
    for (const el of main.querySelectorAll(targets.join(','))) {
      if (!anchor?.contains(el) && el.getBoundingClientRect().top >= innerHeight) {
        observer.observe(el)
      }
    }
  })

  onUnmounted(() => observer?.disconnect())
}
