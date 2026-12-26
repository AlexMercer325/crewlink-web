<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Sparkle } from '@lucide/vue'
import { frameHeight, frameWidth, layers, placement } from './heroLayers'
import OctopusEyes from './OctopusEyes.vue'
import { useHeroPointer } from './useHeroPointer'

const props = defineProps<{ suspended: boolean }>()
const sky = ref<HTMLElement>()
const offscreen = ref(false)
const inactive = ref(false)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const syncMotion = () => { inactive.value = motion.matches || document.hidden }
const paused = computed(() => offscreen.value || props.suspended || inactive.value)
useHeroPointer(sky, paused)
const glints = [
  [1112, 175, 46, 46], [1544, 132, 52, 55], [1627, 315, 38, 38],
  [941, 370, 38, 40], [1061, 615, 40, 42], [799, 505, 30, 30],
]
let visibility: IntersectionObserver | undefined

onMounted(() => {
  syncMotion()
  motion.addEventListener('change', syncMotion)
  document.addEventListener('visibilitychange', syncMotion)
  if (!sky.value || !('IntersectionObserver' in window)) return
  visibility = new IntersectionObserver(([entry]) => {
    offscreen.value = !entry.isIntersecting
  })
  visibility.observe(sky.value)
})
onUnmounted(() => {
  visibility?.disconnect()
  motion.removeEventListener('change', syncMotion)
  document.removeEventListener('visibilitychange', syncMotion)
})
</script>

<template>
  <div ref="sky" class="sky" :class="{ paused }" aria-hidden="true">
    <div class="panorama">
      <img class="clouds" src="/crewlink-clouds.webp" :width="frameWidth" :height="frameHeight" alt="" fetchpriority="high" />
      <div class="orbit">
        <svg viewBox="0 0 1881 836" fill="none" stroke="white" stroke-linecap="round">
          <ellipse cx="1317" cy="338" rx="483" ry="106" transform="rotate(-7 1317 338)" stroke-width="2.5" opacity=".68" />
          <ellipse cx="1317" cy="343" rx="452" ry="108" transform="rotate(-8 1317 343)" stroke-width="1.7" opacity=".3" />
          <path d="M847 613 C937 692 1535 687 1710 559" stroke-width="2.2" opacity=".62" />
          <ellipse class="signal" cx="1317" cy="338" rx="483" ry="106" transform="rotate(-7 1317 338)"
            pathLength="100" stroke-width="5" stroke-dasharray=".2 1 2 46.8" />
          <path class="signal reverse" d="M847 613 C937 692 1535 687 1710 559"
            pathLength="100" stroke-width="4" stroke-dasharray="4 96" />
        </svg>
        <Sparkle v-for="(box, index) in glints" :key="index" class="glint" fill="white" color="white" :stroke-width=".5"
          :style="{...placement(box), animationDelay: -index * 1.15 + 's'}" />
      </div>
      <div class="foreground">
        <div v-for="piece in layers" :key="piece.id" :class="['piece', piece.id]" :style="placement(piece.box)">
          <svg :viewBox="piece.box.join(' ')" preserveAspectRatio="none">
            <defs>
              <clipPath :id="'clip-' + piece.id"><path clip-rule="evenodd" :d="piece.contour" /></clipPath>
            </defs>
            <image href="/crewlink-sky.webp" :width="frameWidth" :height="frameHeight" :clip-path="'url(#clip-' + piece.id + ')'" />
            <OctopusEyes v-if="piece.id === 'octopus' && !paused" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sky { position:absolute; inset:0; z-index:-1; width:min(100%,1710px); margin:auto; pointer-events:none; }
.panorama { position:absolute; top:50%; left:50%; width:100%; aspect-ratio:1881 / 836; transform:translate(-50%, -50%); }
.clouds,.orbit,.foreground,.orbit > svg:first-child,.piece > svg { position:absolute; inset:0; width:100%; height:100%; }
.piece,.glint { position:absolute; }
.glint { opacity:.86; filter:drop-shadow(0 0 6px #fff9); }

/* Each cutout has its own pivot, depth, pitch and oscillation period. */
.piece { --lift: 10%; --roll: 4deg; --drift: 5%; --pitch: 7deg; }
.octopus { --period: 5.6s; --phase: -1.35s; --lift: 3.1%; --drift: 1.1%; --roll: 1.9deg; --pitch: 0deg; transform-origin: 52% 43%; }
.database { --period: 4.5s; --phase: -2.4s; --roll: -4deg; --travel: 11%; }
.workflow { --period: 5.1s; --phase: -.35s; --lift: 12%; --drift: -6%; --travel: 16%; }
.document { --period: 4.8s; --phase: -1.4s; --roll: 5deg; --pitch: -8deg; --travel: 18%; }
.chat { --period: 4.1s; --phase: -3.1s; --roll: -3deg; --lift: 11%; --travel: 9%; }
.bead-left { --period: 6.3s; --phase: -1s; --lift: 24%; --drift: 22%; --travel: -27%; }
.bead-right { --period: 6.8s; --phase: -4s; --lift: 21%; --drift: -16%; --travel: -38%; }

@media (prefers-reduced-motion: no-preference) {
  /* Nested transform keeps pointer response independent from each floating loop. */
  .piece:not(.octopus) > svg {
    transform: translate3d(calc(var(--pointer-x, 0) * var(--travel)), calc(var(--pointer-y, 0) * var(--travel)), 0);
    transition: transform .5s cubic-bezier(.18,.72,.24,1);
  }
  .piece {
    animation: float var(--period) ease-in-out var(--phase) infinite,
      sway calc(var(--period) * 1.6) ease-in-out var(--phase) infinite;
  }
  @keyframes float {
    0%,100% { translate:0 calc(-1 * var(--lift)); }
    50% { translate:0 var(--lift); }
  }
  @keyframes sway {
    0%,100% { transform:perspective(800px) translateX(var(--drift)) rotateY(var(--pitch)) rotate(var(--roll)); }
    50% { transform:perspective(800px) translateX(calc(-1 * var(--drift))) rotateY(calc(-1 * var(--pitch))) rotate(calc(-1 * var(--roll))); }
  }
  .glint { animation:twinkle 3.7s ease-in-out infinite; }
  @keyframes twinkle {
    0%,100% { transform:scale(.63) rotate(-8deg); opacity:.38; }
    45% { transform:scale(1.08) rotate(5deg); opacity:1; }
  }
  .signal { animation:transmit 14s linear infinite; }
  .reverse { animation-duration:8s; animation-direction:reverse; }
  @keyframes transmit { to { stroke-dashoffset:-100; } }
  .paused :is(.glint,.signal,.piece) { animation-play-state:paused; }
}

@media(min-width:1711px) {
  .sky { mask-image:linear-gradient(90deg,transparent,black 8%,black 96%,transparent); }
}
@media(max-width:1150px) {
  .panorama { mask-image:linear-gradient(transparent,black 13%,black 87%,transparent); }
}
@media(max-width:760px) {
  .sky { position:relative; width:100%; order:2; margin:-10px 0 0; aspect-ratio:1.35; mask-image:linear-gradient(transparent,black 16%); }
  /* Keep the same framing as the desktop artwork cropped at object-position 99%. */
  .panorama { top:0; left:99%; width:auto; height:100%; transform:translateX(-99%); mask-image:none; }
}
@media(max-width:560px) {
  .sky { aspect-ratio:1.27; }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline:view()) {
    .orbit,.foreground {
      animation:drift linear both;
      animation-timeline:--hero;
      animation-range:exit 0% exit 100%;
    }
    .orbit { --depth:9%; }
    .foreground { --depth:-6%; }
    @keyframes drift { to { transform:translateY(var(--depth)); } }
  }
}
</style>
