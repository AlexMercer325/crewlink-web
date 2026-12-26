<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { X } from '@lucide/vue'

defineProps<{ title: string; wide?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const root = ref<HTMLDialogElement>()
onMounted(() => root.value?.showModal())
</script>

<template>
  <dialog ref="root" :class="{ wide }" aria-labelledby="dialog-title"
    @close="emit('close')" @click.self="root?.close()">
    <div class="panel">
      <div class="head">
        <h2 id="dialog-title" tabindex="-1" autofocus>{{ title }}</h2>
        <button class="close" @click="root?.close()" aria-label="关闭弹窗"><X :size="20" /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
:global(html:has(dialog[open])) { overflow: hidden; }
dialog { border:0; padding:0; background:white; color:var(--ink); width:min(510px,100% - 28px); max-width:none; max-height:calc(100dvh - 32px); border-radius:24px; box-shadow:0 24px 90px #19245a38; overscroll-behavior:contain; }
dialog.wide { width:min(780px,100% - 28px); }
dialog::backdrop { background:#0a193461; backdrop-filter:blur(5px); }
.panel { padding:28px 32px 32px; }
.head { display:flex; align-items:center; gap:12px; justify-content:space-between; margin-bottom:22px; }
h2 { font-size:24px; line-height:1.4; outline:none; }
.close { display:grid; place-items:center; border-radius:50%; width:34px; height:34px; color:#67718d; flex:none; }
.close:hover { background:#f2f5fb; }
@media(max-width:550px) {
  .panel { padding:20px 18px 24px; }
  h2 { font-size:20px; }
  .head { margin-bottom:16px; }
}
</style>
