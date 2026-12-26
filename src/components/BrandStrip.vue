<script setup lang="ts">
const products = ['OpenAI', 'DeepSeek', 'Claude', 'Gemini', 'Qwen', '飞书', '钉钉', 'Notion']
const files = ['openai', 'deepseek', 'claude', 'gemini', 'qwen', 'feishu', 'dingtalk', 'notion']
</script>

<template>
  <section aria-label="模型与工具" class="connections">
    <p>连接主流大模型与办公工具</p>
    <div class="brands">
      <div v-for="(file, i) in files" :key="file" class="brand" :class="file">
        <img :src="'/brands/' + file + '.svg'" alt="" class="symbol" />
        <span v-if="file === 'feishu' || file === 'dingtalk'">{{ products[i] }}</span>
        <img v-else :src="'/brands/' + file + '-text.svg'" :alt="products[i]" class="name" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.connections { text-align:center; padding: clamp(28px, 2.8vw, 50px) 0 clamp(54px,5.1vw,84px); }
p { font-size: 15px; color:#748097; display: flex; gap: 22px; align-items: center; justify-content: center; letter-spacing:.08em; }
p::before, p::after { content:''; height:1px; width:min(9vw,100px); background:linear-gradient(90deg,transparent,#ced5e2); }
p::after { transform: rotate(180deg); }
.brands { display:flex; align-items:center; justify-content:space-between; width:min(87%, 1270px); margin:clamp(26px,2.35vw,37px) auto 0; font-size: clamp(14px,1.54vw,23px); }
.brand { display:flex; align-items:center; justify-content:center; gap:.27em; color:#1c263b; opacity:.77; }
.brand img { filter: brightness(0) saturate(100%) invert(15%) sepia(10%) saturate(1450%) hue-rotate(182deg); }
.symbol { height:1.42em; max-width:none; }
.name { height:1em; max-width:none; }
.brand span { line-height:1; font-size:1.05em; font-weight:750; letter-spacing:-.05em; }
.deepseek .symbol { height:1.6em; }
.deepseek .name { height:.92em; }
.claude .symbol { height:1.25em; }
.gemini .name { height:1.12em; }
.qwen .name { height:.99em; }
.feishu .symbol { height:1.16em; }
.dingtalk .symbol { height:1.42em; }
.notion .name { height:.89em; }
@media(max-width: 920px) {
  .brands { display:grid; grid-template-columns: repeat(4,1fr); gap:26px 0; font-size:clamp(14px,2.3vw,19px); }
}
@media(max-width: 600px) {
  .connections { padding:28px 0 44px; }
  .brands { width:94%; gap:21px 0; grid-template-columns: 1fr 1.26fr 1fr 1fr; font-size:3.04vw; margin-top:21px; }
  p { font-size:13px; gap:14px; }
}
</style>
