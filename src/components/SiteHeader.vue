<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { ArrowUpRight, ChevronDown, Menu, X } from '@lucide/vue'
import Wordmark from './Wordmark.vue'
import { capabilities, scenarios, type Scenario } from '../content'

const emit = defineEmits<{
  feature: [index: number]
  solution: [item: Scenario]
  contact: []
  trial: []
}>()
const root = ref<HTMLElement>()
const mobile = ref(false)
const menu = ref('')
let clickedMenu = ''
const current = ref('home')
const elevated = ref(false)
const groups = ['产品能力', '解决方案']
let sections: HTMLElement[] = []

function update() {
  elevated.value = window.scrollY > 12
  const limit = Math.min(260, window.innerHeight * .36)
  current.value = sections.filter(s => s.getBoundingClientRect().top < limit).at(-1)?.id ?? 'home'
}
function dismiss() {
  mobile.value = false
  menu.value = ''
  clickedMenu = ''
}
function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) dismiss()
}
function hover(event: PointerEvent, key: string) {
  if (event.pointerType === 'mouse' && !mobile.value) {
    menu.value = key
    clickedMenu = ''
  }
}
function toggle(event: MouseEvent, key: string) {
  const alreadyOpen = menu.value === key && (clickedMenu === key || mobile.value || event.detail === 0)
  clickedMenu = menu.value = alreadyOpen ? '' : key
}
const onResize = () => { if (innerWidth > 960 && mobile.value) dismiss() }
onMounted(() => {
  sections = Array.from(document.querySelectorAll('main > section[id]'))
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', onResize)
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onUnmounted(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <header ref="root" :class="{ elevated }" @keydown.esc="dismiss">
    <div class="bar">
      <Wordmark @click="dismiss" />
      <nav aria-label="主导航" id="site-nav" :class="{ expanded: mobile }">
        <a href="#home" class="link" :class="{ selected: current === 'home' }" @click="dismiss">首页</a>
        <div v-for="(group, i) in groups" :key="group" class="group"
          @pointerenter="hover($event,group)" @pointerleave="hover($event,'')">
          <button class="link" :aria-expanded="menu === group"
            :class="{ selected: !i && current === 'features' }" @click="toggle($event,group)">
            {{ group }} <ChevronDown :size="14" />
          </button>
          <div v-if="menu === group" class="dropdown">
            <template v-if="!i">
              <a v-for="(item, index) in capabilities" :key="item.name" href="#features" @click="dismiss();emit('feature',index)">
                <component :is="item.icon" :size="18" />{{ item.name }}
              </a>
            </template>
            <template v-else>
              <button v-for="item in scenarios" :key="item.id" @click="dismiss();emit('solution',item)">
                <component :is="item.icon" :size="18" />{{ item.name }}
              </button>
            </template>
          </div>
        </div>
        <a class="link" href="#templates" :class="{ selected: current === 'templates' }" @click="dismiss">模板中心</a>
        <a class="link" href="#help" :class="{ selected: current === 'help' }" @click="dismiss">帮助中心</a>
        <button class="link mobile-contact" @click="dismiss();emit('contact')">联系我们</button>
      </nav>
      <div class="tools">
        <button class="contact" @click="dismiss();emit('contact')">联系我们</button>
        <button class="cta blue" @click="dismiss();emit('trial')">免费体验 <ArrowUpRight :size="17" :stroke-width="2" /></button>
        <button class="menu" aria-controls="site-nav" :aria-expanded="mobile" :aria-label="mobile ? '关闭导航' : '打开导航'"
          @click="mobile = !mobile; menu = ''"><component :is="mobile ? X : Menu" :size="24" /></button>
      </div>
    </div>
  </header>
</template>

<style scoped>
header { position:sticky; top:0; z-index:20; background:rgba(255,255,255,.96); height:var(--nav); transition:box-shadow .2s; }
header.elevated { box-shadow:0 1px 0 #11235910,0 5px 30px #151d3508; backdrop-filter:blur(18px); }
.bar, nav, .link, .tools, .group { display:flex; align-items:center; height:100%; }
.bar { justify-content:space-between; width:min(90%,1440px); margin:auto; font-size:clamp(14px,1.12vw,16px); font-weight:500; }
nav { gap:clamp(22px,3vw,55px); }
.link { position:relative; gap:6px; transition:color .15s; }
.link:hover,.link.selected,.link[aria-expanded=true],.contact:hover { color:var(--blue); }
.selected::after { position:absolute; content:''; width:22px; height:3px; border-radius:4px; bottom:calc(50% - 21px); left:calc(50% - 11px); background:var(--blue); }
.group { position:relative; }
.link svg { transition:transform .2s; }
.link[aria-expanded=true] svg { transform:rotate(180deg); }
.tools { gap:clamp(22px,2.2vw,36px); }
.cta { font-size:inherit; font-weight:550; min-height:41px; padding:0 21px 1px; gap:6px; }
.dropdown { position:absolute; top:calc(100% - 6px); left:50%; transform:translateX(-50%); width:212px; padding:9px; background:white; border:1px solid #e9edf6; border-radius:16px; box-shadow:0 12px 50px #1826521a; }
.dropdown > * { display:flex; align-items:center; width:100%; gap:12px; font-size:15px; padding:13px 12px; border-radius:10px; }
.dropdown > *:hover,.dropdown > *:focus-visible { background:#f2f6ff; color:var(--blue); }
.dropdown svg { color:var(--blue); }
.menu,.mobile-contact { display:none; }
@media(max-width:960px) {
  .bar { width:91%; }
  .tools { gap:18px; }
  nav { display:none; }
  nav.expanded { display:block; max-height:calc(100dvh - var(--nav)); overflow:auto; padding:8px 5vw 22px; background:white; position:absolute; left:0; top:100%; height:auto; width:100%; box-shadow:0 18px 30px #0d1a4515; }
  .group { display:block; height:auto; }
  .link { padding:14px 0; height:auto; font-size:16px; justify-content:space-between; width:100%; }
  .selected::after,.contact { display:none; }
  .mobile-contact,.menu { display:flex; }
  .menu { align-items:center; justify-content:center; width:30px; height:40px; }
  .dropdown { position:static; transform:none; width:100%; border:none; background:#f7f9ff; box-shadow:none; display:grid; grid-template-columns:1fr 1fr; }
}
@media(max-width:550px) {
  .tools { gap:12px; }
  .cta { padding:0 14px; min-height:35px; font-size:13px; gap:3px; }
  .dropdown { display:block; padding:5px; }
  .dropdown > * { padding:10px 12px; }
  .wordmark { font-size:21px; }
}
@media(max-width:355px) {
  .wordmark { font-size:18px; }
  .tools { gap:8px; }
  .cta { padding:0 11px; }
}
</style>
