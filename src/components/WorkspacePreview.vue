<script setup lang="ts">
import { ChartColumn, Check, ChevronRight, CircleCheck, FileText, MessagesSquare, Sheet, Sparkles, UserRoundCheck, WandSparkles } from '@lucide/vue'

defineProps<{ step: number }>()
const connections = [
  { icon: Sheet, name: '销售明细.xlsx', source: '订单数据' },
  { icon: FileText, name: '销售部周报模板', source: '团队知识库' },
  { icon: MessagesSquare, name: '销售一组', source: '飞书群聊' }
]
const nodes = [
  { icon: ChartColumn, name: '数据分析助手', job: '汇总销售明细，计算环比' },
  { icon: FileText, name: '周报助手', job: '按照模板生成本周摘要' },
  { icon: UserRoundCheck, name: '负责人审核', job: '确认内容后发送到销售群' }
]
</script>

<template>
  <div class="workspace">
    <div class="toolbar">
      <img src="/crewlink.jpg" alt="" width="35" height="35" /> CrewLink
      <ChevronRight :size="14" /> <span>销售周报助手</span>
      <small>示例项目</small>
    </div>
    <div :key="step" class="canvas" :class="{ workflow: step === 2 }">
      <div v-if="step === 0" class="composer">
        <div class="composer-icon"><WandSparkles :size="25" /></div>
        <strong>你希望智能体完成什么工作？</strong>
        <p>每周五下午 5 点整理销售数据，对比本周和上周的销售额与订单量，写成一份周报发给我审核。</p>
        <div class="hint"><Sparkles :size="16" /> 已识别任务目标与执行时间</div>
      </div>
      <div v-else-if="step === 1" class="resources">
        <strong>知识与工具</strong>
        <div v-for="item in connections" :key="item.name" class="node">
          <component :is="item.icon" :size="23" />
          <div>{{ item.name }} <small>{{ item.source }}</small></div>
          <span><Check :size="14" /> 已连接</span>
        </div>
      </div>
      <div v-else-if="step === 2" class="flow">
        <div v-for="item in nodes" :key="item.name" class="node">
          <component :is="item.icon" :size="23" />
          <div>{{ item.name }} <small>{{ item.job }}</small></div>
        </div>
      </div>
      <div v-else class="report">
        <strong>销售周报</strong>
        <div class="metrics">
          <div><small>本周销售额</small><b>¥120,000</b><span>环比 +20%</span></div>
          <div><small>本周订单量</small><b>600 笔</b><span>环比 +20%</span></div>
        </div>
        <p>本周新增 100 笔订单，带动销售额增长 2 万元，客单价维持在 200 元。</p>
        <div class="hint"><CircleCheck :size="16" /> 周报已生成，等待审核</div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.workspace { background:#fff; overflow:hidden; border-radius:16px; box-shadow:0 15px 50px #29377c1f; border:1px solid white; font-size:14px; }
.toolbar,.hint,.node,.node span { display:flex; align-items:center; }
.toolbar { border-bottom:1px solid #e9edf7; padding:10px 18px; font-weight:750; letter-spacing:-.035em; gap:5px; }
.toolbar svg { color:#a3acc5; margin:0 5px; }
.toolbar span { font-weight:500; color:#4f5b78; letter-spacing:0; font-size:13px; }
.toolbar small { margin-left:auto; color:#77839d; background:#f4f6fa; padding:3px 9px; border-radius:6px; letter-spacing:0; }
.canvas { min-height:320px; display:grid; place-items:center; padding:25px; animation:enter .35s ease-out; }
.canvas > div { width:min(100%,400px); }
.composer { text-align:center; }
.composer-icon { border-radius:15px; background:linear-gradient(135deg,#6f9aff,#7253fe); width:48px; height:48px; margin:0 auto 14px; display:grid; place-items:center; color:white; box-shadow:0 4px 16px #4869ff35; }
strong { font-size:18px; }
p { line-height:1.8; color:#434f68; }
.composer p { margin:19px 0 14px; text-align:left; padding:14px 17px; border:1px solid #98b0ff; box-shadow:0 0 0 4px #f2f6ff; border-radius:13px; }
.hint { color:var(--blue); gap:6px; font-size:13px; }
.node { gap:15px; font-weight:600; background:white; padding:12px 15px; border-radius:11px; border:1px solid #e0e7f7; margin-top:10px; }
.node > svg { color:#4267f0; }
.node:nth-child(2) > svg { color:#0aac8f; }
.node:nth-child(3) > svg { color:#9260e3; }
.node span { gap:4px; color:#009474; font-size:12px; margin-left:auto; }
small { font-weight:400; font-size:12px; display:block; color:#6e7a95; }
.workflow { background-color:#f8faff; background-image:radial-gradient(#dbe2f1 1px,transparent 1px); background-size:15px 15px; }
.canvas .flow { width:min(100%,265px); }
.flow .node { padding:10px 16px; margin:0; position:relative; box-shadow:0 4px 12px #48589f0d; }
.flow .node + .node { margin-top:28px; }
.flow .node + .node::before { position:absolute; content:''; width:2px; height:28px; bottom:100%; left:50%; background:#a0b5fb; }
.metrics { display:flex; gap:12px; margin:15px 0; }
.metrics div { flex:1; background:#f4f7ff; border-radius:10px; padding:14px; }
.metrics b { display:block; font-size:21px; }
.metrics span { font-size:12px; color:#00886a; }
.report p { margin-bottom:13px; }
@keyframes enter { from { opacity:0; transform:translateY(5px); } }
@media(max-width:580px) {
  .canvas { padding:14px; min-height:305px; }
  .toolbar { padding:7px; gap:2px; }
  .toolbar small { display:none; }
  strong { font-size:16px; }
  .workspace { font-size:13px; }
  .node { gap:8px; padding:12px 8px; }
  .node span { font-size:11px; }
  .metrics div { padding:9px; }
  .metrics b { font-size:16px; }
}
</style>
