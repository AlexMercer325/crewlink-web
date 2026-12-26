<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight, Pause, Play, RotateCcw } from '@lucide/vue'
import DialogFrame from './DialogFrame.vue'
import WorkspacePreview from './WorkspacePreview.vue'
import { capabilities } from '../content'

const emit = defineEmits<{ close: []; trial: [] }>()
const segment = 6
const duration = segment * capabilities.length
const time = ref(0)
const playing = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches)
const step = computed(() => Math.min(Math.floor(time.value / segment), capabilities.length - 1))
const finished = computed(() => time.value >= duration)
const format = (n: number) => '0:' + String(Math.floor(n)).padStart(2, '0')
let timer: number

onMounted(() => {
  timer = window.setInterval(() => {
    if (!playing.value || document.hidden) return
    time.value = Math.min(duration, Math.round(time.value * 10 + 1) / 10)
    if (finished.value) playing.value = false
  }, 100)
})
onUnmounted(() => window.clearInterval(timer))
function toggle() {
  if (finished.value) time.value = 0
  playing.value = !playing.value
}
</script>

<template>
  <DialogFrame title="产品演示 · 销售周报助手" wide @close="emit('close')">
    <div class="demo">
      <div class="preview-stage"><WorkspacePreview :step="step" /></div>
      <div class="controls">
        <button @click="toggle" :aria-label="finished ? '重新播放' : playing ? '暂停演示' : '播放演示'">
          <component :is="finished ? RotateCcw : playing ? Pause : Play" :size="17" :fill="finished ? 'none' : 'currentColor'" />
        </button>
        <input v-model.number="time" type="range" min="0" :max="duration" step="0.1" aria-label="演示进度" @input="playing = false" />
        <span>{{ format(time) }} / {{ format(duration) }}</span>
      </div>
      <div class="chapters">
        <button v-for="(item, index) in capabilities" :key="item.name" :aria-pressed="step === index"
          @click="time = index * segment">{{ item.step }}</button>
      </div>
      <div class="description">
        <p>{{ capabilities[step].caption }}</p>
        <button class="cta blue" @click="emit('trial')">试用模板 <ArrowRight :size="16" /></button>
      </div>
    </div>
  </DialogFrame>
</template>
<style scoped>
.demo .preview-stage { padding:22px 10%; border-radius:16px; }
.controls,.description,.chapters { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.controls { margin:12px 0; font-size:12px; font-variant-numeric:tabular-nums; color:var(--body); }
.controls button { display:grid; width:34px; place-items:center; height:34px; border-radius:50%; background:#eff4ff; color:var(--blue); }
input { flex:1; accent-color:var(--blue); min-width:0; cursor:pointer; }
.chapters button { flex:1; padding:9px 2px; color:#55637e; font-size:14px; border-radius:9px; background:#f6f8fc; }
.chapters [aria-pressed=true] { color:#2d54d8; background:#e8efff; font-weight:600; }
.description { margin-top:19px; gap:22px; }
.description p { color:var(--body); font-size:14px; }
.cta { min-height:40px; font-size:14px; padding:0 17px; }
@media(max-width:600px) {
  .demo .preview-stage { padding:0; }
  .chapters { gap:4px; }
  .chapters button { font-size:12px; }
  .description { flex-direction:column; gap:14px; }
  .description p { min-height:44px; }
  .cta { width:100%; }
}
</style>
