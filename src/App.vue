<script setup lang="ts">
import { defineAsyncComponent, ref, shallowRef } from 'vue'
import { ArrowRight, ArrowUp, ChevronDown, CirclePlay, Sparkles } from '@lucide/vue'
import { capabilities, faqs, scenarios, type Scenario } from './content'
import SiteHeader from './components/SiteHeader.vue'
import BrandStrip from './components/BrandStrip.vue'
import HeroSky from './components/HeroSky.vue'
import { useScrollReveal } from './useScrollReveal'
import Wordmark from './components/Wordmark.vue'
import WorkspacePreview from './components/WorkspacePreview.vue'
import DialogFrame from './components/DialogFrame.vue'

const ContactDialog = defineAsyncComponent(() => import('./components/ContactDialog.vue'))
const DemoDialog = defineAsyncComponent(() => import('./components/DemoDialog.vue'))
const TrialDialog = defineAsyncComponent(() => import('./components/TrialDialog.vue'))
const step = ref(0)
const dialog = ref<'trial' | 'contact' | 'demo' | 'solution'>()
const templateId = ref('service')
const solution = shallowRef(scenarios[0])
useScrollReveal()

function trial(id = 'service') {
  templateId.value = id
  dialog.value = 'trial'
}

function showSolution(item: Scenario) {
  solution.value = item
  dialog.value = 'solution'
}
</script>

<template>
  <SiteHeader @feature="step = $event" @solution="showSolution" @trial="trial()" @contact="dialog = 'contact'" />
  <main>
    <section id="home" class="hero" aria-labelledby="hero-title">
      <HeroSky :suspended="!!dialog" />
      <div class="wrap hero-copy">
        <div class="eyebrow"><Sparkles :size="16" :stroke-width="1.8" /> 一站式 AI 智能体搭建平台</div>
        <h1 id="hero-title">轻松搭建你的<br><span>AI 智能体团队</span></h1>
        <p>用自然语言创建智能体，连接知识库与业务工具，<br>让多个智能体协作，自动完成复杂任务。</p>
        <div class="hero-actions">
          <button class="cta blue" @click="trial()">立即体验 <ArrowRight :size="20" /></button>
          <button class="cta white" @click="dialog = 'demo'"><CirclePlay :size="20" /> 观看演示</button>
        </div>
      </div>
    </section>
    <BrandStrip />

    <section id="features" class="section features">
      <div class="wrap">
        <div class="section-heading">
          <span>产品能力</span>
          <h2>从一句话到一份销售周报</h2>
        </div>
        <div class="feature-layout">
          <div class="steps" role="group" aria-label="产品能力">
            <button v-for="(item, index) in capabilities" :key="item.name"
              :aria-pressed="step === index" @click="step = index">
              <component :is="item.icon" :size="23" />
              <span>{{ item.name }}<small v-if="step === index">{{ item.description }}</small></span>
            </button>
          </div>
          <p class="mobile-description">{{ capabilities[step].description }}</p>
          <div class="preview-stage">
            <WorkspacePreview :step="step" />
          </div>
        </div>
      </div>
    </section>

    <section id="templates" class="section templates">
      <div class="wrap">
        <div class="section-heading">
          <span>模板中心</span>
          <h2>选一个模板，<wbr>搭建首个智能体</h2>
        </div>
        <div class="cards">
          <article v-for="item in scenarios" :key="item.id">
            <button class="card-detail" @click="showSolution(item)">
              <span class="picture"><img loading="lazy" :src="'/' + item.id + '.webp'" alt="" width="840" height="473" /></span>
              <span class="card-name">{{ item.title }}</span>
              <span class="summary">{{ item.text }}</span>
            </button>
            <button class="use" @click="trial(item.id)">使用模板 <ArrowRight :size="16" /></button>
          </article>
        </div>
      </div>
    </section>

    <section id="help" class="section help">
      <div class="wrap help-layout">
        <div class="section-heading">
          <span>帮助中心</span>
          <h2>常见问题</h2>
          <button class="use" @click="dialog = 'contact'">联系我们 <ArrowRight :size="17" /></button>
        </div>
        <div class="questions">
          <details v-for="[question, answer] in faqs" :key="question" name="help">
            <summary>{{ question }} <ChevronDown :size="20" /></summary>
            <p>{{ answer }}</p>
          </details>
        </div>
      </div>
    </section>
    <div class="banner">
      <h2>让 AI 智能体加入你的团队</h2>
      <button class="cta blue" @click="trial()">免费体验 <ArrowRight :size="19" /></button>
    </div>
  </main>
  <footer class="wrap">
    <Wordmark />
    <span>© {{ new Date().getFullYear() }} CrewLink</span>
    <a href="#features">产品能力</a>
    <a href="#templates">模板中心</a>
    <a href="#help">帮助中心</a>
    <button @click="dialog = 'contact'">联系我们</button>
    <a class="top" href="#home" aria-label="回到顶部"><ArrowUp :size="18" /></a>
  </footer>

  <TrialDialog v-if="dialog === 'trial'" :initial-template="templateId" @close="dialog = undefined" />
  <ContactDialog v-else-if="dialog === 'contact'" @close="dialog = undefined" />
  <DemoDialog v-else-if="dialog === 'demo'" @close="dialog = undefined" @trial="trial('reports')" />
  <DialogFrame v-else-if="dialog === 'solution'" :title="solution.name + '解决方案'" @close="dialog = undefined">
    <div class="solution">
      <img :src="'/' + solution.id + '.webp'" alt="" />
      <h3>{{ solution.title }}</h3>
      <ol>
        <li v-for="line in solution.steps" :key="line">{{ line }}</li>
      </ol>
      <button class="cta blue" @click="trial(solution.id)">使用此模板 <ArrowRight :size="17" /></button>
    </div>
  </DialogFrame>
</template>
