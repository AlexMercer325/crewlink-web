import { watchEffect, type Ref } from 'vue'

// Convert the cursor to the moving octopus's own coordinate system. Its SVG
// matrix includes the responsive crop, buoyancy, tilt and scroll parallax.
export function useHeroPointer(root: Ref<HTMLElement | undefined>, paused: Ref<boolean>) {
  watchEffect(onCleanup => {
    if (paused.value || !root.value) return
    const stage = root.value
    const face = stage.querySelector<SVGGElement>('.face')
    if (!face) return

    let frame = 0
    let cursor: DOMPoint | undefined
    function update() {
      frame = 0
      const matrix = face!.getScreenCTM()
      if (!cursor || !matrix) return
      const point = cursor.matrixTransform(matrix.inverse())
      const x = point.x - 1352.65
      const y = point.y - 304.75
      const distance = Math.hypot(x, y, 145)
      face!.style.setProperty('--look-x', (14 * x / distance).toFixed(2) + 'px')
      face!.style.setProperty('--look-y', (11 * y / distance).toFixed(2) + 'px')

      // Up close, the face can drift past a stationary cursor.
      if (distance < 270) frame = requestAnimationFrame(update)
    }
    function queue() {
      if (cursor && !frame) frame = requestAnimationFrame(update)
    }
    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      cursor = new DOMPoint(event.clientX, event.clientY)
      stage.style.setProperty('--pointer-x', (2 * event.clientX / innerWidth - 1).toFixed(3))
      stage.style.setProperty('--pointer-y', (2 * event.clientY / innerHeight - 1).toFixed(3))
      queue()
    }
    function reset() {
      cursor = undefined
      cancelAnimationFrame(frame)
      frame = 0
      stage.style.removeProperty('--pointer-x')
      stage.style.removeProperty('--pointer-y')
      face!.style.removeProperty('--look-x')
      face!.style.removeProperty('--look-y')
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('pointercancel', reset)
    window.addEventListener('blur', reset)
    window.addEventListener('resize', reset)
    window.addEventListener('scroll', queue, { passive: true })
    onCleanup(() => {
      reset()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
      window.removeEventListener('resize', reset)
      window.removeEventListener('scroll', queue)
    })
  }, { flush: 'post' })
}
