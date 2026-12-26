<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { frameWidth, frameHeight } from './heroLayers'

// Locations and lens axes measured in the original illustration's viewBox.
const eyes = [
  { side: 'left', x: 1285.8, y: 330.9, tilt: -21, skin: ['#e1e7fa', '#dde1f8', '#e2d3ec'] },
  { side: 'right', x: 1419.5, y: 278.6, tilt: -28, skin: ['#e0e4fc', '#e2e5fa', '#e5e2f6'] },
]
const closed = ref(0)
const opening = computed(() => {
  // The upper lid travels farther than the lower lid. Both meet in a smiling arc.
  const gap = 1 - closed.value
  const top = 3 - 27 * gap
  const bottom = 3 + 21 * gap
  return `M-20 ${top} Q0 ${top - 12} 20 ${top} V${bottom} Q0 ${bottom - 12 * closed.value} -20 ${bottom} Z`
})

let timer = 0
let frame = 0
function scheduleBlink(first = false) {
  timer = window.setTimeout(() => {
    const start = performance.now()
    const blink = (now: number) => {
      const ms = Math.max(0, now - start)
      const amount = Math.min(1, ms / 85, Math.max(0, (240 - ms) / 120))
      closed.value = amount * amount * (3 - 2 * amount)
      if (ms < 240) frame = requestAnimationFrame(blink)
      else scheduleBlink()
    }
    frame = requestAnimationFrame(blink)
  }, first ? 1600 + Math.random() * 1700 : 3200 + Math.random() * 3800)
}

onMounted(() => scheduleBlink(true))
onUnmounted(() => {
  clearTimeout(timer)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <g class="face">
    <defs>
      <radialGradient id="eye-feather">
        <stop offset=".79" stop-color="white" />
        <stop offset="1" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="eye-skin" maskUnits="userSpaceOnUse" x="-32" y="-34" width="64" height="72">
        <ellipse cy="2" rx="29" ry="34" fill="url(#eye-feather)" />
      </mask>
      <radialGradient id="eye-shadow">
        <stop offset=".45" stop-color="#474079" stop-opacity=".42" />
        <stop offset="1" stop-color="#77719f" stop-opacity="0" />
      </radialGradient>
      <clipPath id="eye-lens"><ellipse rx="16.4" ry="19.2" /></clipPath>
      <clipPath id="eye-lids"><path :d="opening" /></clipPath>
    </defs>
    <g v-for="eye in eyes" :key="eye.side" :transform="'translate(' + eye.x + ' ' + eye.y + ')'">
      <linearGradient :id="'skin-' + eye.side" x1="40%" y1="0%" x2="60%" y2="100%">
        <stop v-for="(color, i) in eye.skin" :key="color" :offset="i / 2" :stop-color="color" />
      </linearGradient>
      <ellipse rx="29" ry="34" cy="2" :fill="'url(#skin-' + eye.side + ')'" mask="url(#eye-skin)" />
      <g class="gaze">
        <g :transform="'rotate(' + eye.tilt + ')'">
          <ellipse cy="4" rx="23" ry="25" fill="url(#eye-shadow)" :opacity="1 - closed" />
          <g clip-path="url(#eye-lids)">
            <g clip-path="url(#eye-lens)">
              <image href="/crewlink-sky.webp" :width="frameWidth" :height="frameHeight"
                :transform="'rotate(' + -eye.tilt + ') translate(' + -eye.x + ' ' + -eye.y + ')'" />
            </g>
          </g>
          <path d="M-15 0 Q0 -7 15 0" stroke="#172357" stroke-linecap="round" stroke-width="5" fill="none"
            :opacity="Math.max(0, closed * 4 - 3)" />
        </g>
      </g>
    </g>
  </g>
</template>

<style scoped>
.gaze {
  transform: translate(var(--look-x, 0px), var(--look-y, 0px));
  transition: transform .13s cubic-bezier(.2,.7,.35,1);
}
</style>
