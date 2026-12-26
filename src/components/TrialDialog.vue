<script setup lang="ts">
import { nextTick, onMounted, reactive, ref, shallowRef } from 'vue'
import { ArrowLeft, ArrowRight, ChartColumn, Headphones, NotebookPen, PenLine, RotateCcw, X } from '@lucide/vue'

const props = defineProps<{ initialTemplate?: string }>()
const emit = defineEmits<{ close: [] }>()

const templates = [
  {
    id: 'service', label: '智能客服', icon: Headphones,
    name: '售后服务助手',
    prompt: '你是电商售后客服。根据店铺规则回答发货、退换货问题，给出具体操作步骤。信息不足时，先向顾客确认。',
    samples: [
      { label: '退货申请', question: '昨天收到的背包还没拆，怎么退货？', answer: '背包未拆封，可以申请 7 天无理由退货。\n\n1. 在「我的订单」中找到背包。\n2. 选择「申请售后」→「退货退款」。\n3. 提交后，按页面提示预约上门取件。\n\n记得保留吊牌和原包装。' },
      { label: '发货时间', question: '今天上午下单的现货，什么时候能寄出？', answer: '店铺每天 16 点前付款的现货订单，当天就会寄出。\n\n如果你上午已经付款，今晚可以在「我的订单」里查看物流单号。' },
    ],
  },
  {
    id: 'reports', label: '数据周报', icon: ChartColumn,
    name: '销售周报助手',
    prompt: '你是销售分析师。对比本周与上周的数据，计算关键指标的变化。用简短的周报说明变化原因和下一步建议。',
    samples: [
      { label: '销售分析', question: '本周销售额 12 万、订单 600 笔，上周 10 万、500 笔。帮我写份周报。', answer: '本周销售额 12 万元，环比增长 20%。\n\n订单从 500 笔增至 600 笔，客单价维持在 200 元。销售额的增长全部来自新增订单。\n\n下周建议按渠道拆分这 100 笔增量，找出表现最好的获客渠道。' },
      { label: '转化分析', question: '本周访客 8,000 人，下单 320 人。上周访客 6,000 人，下单 300 人。转化表现如何？', answer: '本周下单转化率为 4%，比上周的 5% 下降了 1 个百分点。\n\n访客增加了 2,000 人，下单人数只增加了 20 人。建议先检查新增流量的来源，再比较各渠道的加购率和支付率。' },
    ],
  },
  {
    id: 'meeting', label: '会议纪要', icon: NotebookPen,
    name: '项目会议助手',
    prompt: '你负责整理项目会议记录。提取会议结论，按截止时间列出待办事项和负责人，并提醒团队哪些问题还需要确认。',
    samples: [
      { label: '项目例会', question: '周五发布新版。小林周三前交付设计，小周周四完成测试，发布时间还没定。', answer: '会议结论\n新版计划周五发布。\n\n待办事项\n· 小林负责在周三前交付设计稿。\n· 小周负责在周四完成测试。\n\n待确认事项\n周五的具体发布时间。' },
      { label: '活动筹备', question: '下周二办线上分享会。今天小夏发邀请函，周一小齐安排彩排，主持人待定。', answer: '会议结论\n下周二举办线上分享会。\n\n待办事项\n· 小夏今天发送邀请函。\n· 小齐下周一组织彩排。\n\n待确认事项\n请在彩排前敲定主持人。' },
    ],
  },
  {
    id: 'content', label: '内容创作', icon: PenLine,
    name: '品牌文案助手',
    prompt: '你是品牌内容编辑。根据产品卖点和发布渠道撰写简洁自然的中文文案。用具体场景说明产品能帮用户做什么。',
    samples: [
      { label: '新品文案', question: '给一款 220 克、可折叠的通勤双肩包写一条社交平台新品文案。', answer: '给下班后的临时计划，留一点空间。\n\n早上把它折起来，放进通勤包。晚上路过市集，展开就能装下刚出炉的面包和一束花。\n\n220 克的折叠双肩包，今天上新。' },
      { label: '活动邀请', question: '为周六下午 3 点的手冲咖啡体验课写一则邀请，适合第一次手冲的人。', answer: '这周六，一起来冲第一杯咖啡。\n\n下午 3 点，从闻香、磨豆到第一次注水，跟着老师一步步找到你喜欢的风味。零基础也能参加。\n\n想来试试吗？回复「手冲」预约座位。' },
    ],
  },
] as const

type Template = (typeof templates)[number]

function loadDraft(template: Template) {
  const key = 'crewlink.trial.' + template.id
  const draft = { name: String(template.name), prompt: String(template.prompt) }
  try {
    const config = JSON.parse(localStorage.getItem(key) || 'null')
    if (typeof config?.name === 'string' && typeof config?.prompt === 'string') {
      draft.name = config.name
      draft.prompt = config.prompt
    }
  } catch {
    // Private browsing or an unreadable draft should not block the demo.
  }
  return { ...template, key, draft: reactive(draft) }
}

const options = templates.map(loadDraft)
const current = shallowRef(options.find(item => item.id === props.initialTemplate) ?? options[0]!)
const sample = shallowRef<Template['samples'][number]>(current.value.samples[0])
const dialog = ref<HTMLDialogElement>()
const title = ref<HTMLHeadingElement>()
const preview = ref(false)
const saved = ref(false)

onMounted(() => dialog.value?.showModal())

function resetDraft() {
  const { draft, name, prompt } = current.value
  Object.assign(draft, { name, prompt })
}

async function switchView(showPreview: boolean) {
  if (showPreview) {
    const { key, draft, samples } = current.value
    draft.name = draft.name.trim()
    draft.prompt = draft.prompt.trim()
    if (!draft.name || !draft.prompt) return
    try {
      localStorage.setItem(key, JSON.stringify(draft))
      saved.value = true
    } catch {
      saved.value = false
    }
    sample.value = samples[0]
  }
  preview.value = showPreview
  await nextTick()
  title.value?.focus()
}
</script>

<template>
  <dialog ref="dialog" class="trial" aria-labelledby="trial-title" aria-describedby="trial-note"
    @close="emit('close')" @click.self="dialog?.close()">
    <div class="panel">
      <button type="button" class="dismiss" aria-label="关闭体验" @click="dialog?.close()"><X :size="20" /></button>
      <h2 id="trial-title" ref="title" tabindex="-1" autofocus>{{ preview ? '试运行智能体' : '搭建你的智能体' }}</h2>
      <p id="trial-note">
        <template v-if="preview">{{ saved ? '配置已保存在此浏览器。' : '浏览器无法保存配置。' }}以下为模板示例，未调用模型。</template>
        <template v-else>配置仅保存在此浏览器。试运行使用预设对话。</template>
      </p>

      <form v-if="!preview" @submit.prevent="switchView(true)">
        <fieldset>
          <legend>选择模板</legend>
          <div class="choices">
            <label v-for="item in options" :key="item.id" :class="{ active: item.id === current.id }">
              <input type="radio" name="template" :value="item.id" :checked="item.id === current.id" @change="current = item" />
              <component :is="item.icon" :size="20" />{{ item.label }}
            </label>
          </div>
        </fieldset>
        <label class="field">智能体名称
          <input v-model="current.draft.name" type="text" maxlength="24" placeholder="给智能体取个名字" required />
        </label>
        <div>
          <div class="prompt-label">
            <label for="trial-prompt">角色与任务</label>
            <button type="button" class="reset" @click="resetDraft"><RotateCcw :size="13" />重置模板</button>
          </div>
          <textarea id="trial-prompt" v-model="current.draft.prompt" maxlength="600" rows="4"
            placeholder="描述它的角色、需要完成的任务和回答方式" required></textarea>
        </div>
        <button type="submit" class="action primary" :disabled="!current.draft.name.trim() || !current.draft.prompt.trim()">
          保存并试运行 <ArrowRight :size="17" />
        </button>
      </form>

      <div v-else class="preview">
        <div class="samples" role="group" aria-label="切换示例">
          <button v-for="item in current.samples" :key="item.label" :aria-pressed="item === sample"
            @click="sample = item">{{ item.label }}</button>
        </div>
        <div class="conversation" aria-live="polite">
          <p class="question">{{ sample.question }}</p>
          <div class="agent"><component :is="current.icon" :size="17" />{{ current.draft.name }}</div>
          <p class="answer">{{ sample.answer }}</p>
        </div>
        <div class="actions">
          <button class="action secondary" @click="switchView(false)"><ArrowLeft :size="16" />编辑配置</button>
          <button class="action primary" @click="dialog?.close()">完成体验</button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
:global(html:has(.trial[open])) { overflow: hidden; }
.trial {
  --accent: #4264fa;
  --edge: #dde3f0;
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(536px, 100% - 28px);
  max-width: none;
  max-height: calc(100dvh - 28px);
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: none;
  border-radius: 24px;
  background: white;
  box-shadow: 0 24px 90px #19245a38;
  color: #18213b;
  text-align: left;
  font-size: 14px;
  line-height: 1.5;
}
.trial::backdrop { background: #0a193461; backdrop-filter: blur(5px); }
.panel { position: relative; padding: 32px; }
h2, p, fieldset, legend { margin: 0; padding: 0; border: 0; }
h2 { font-size: 25px; line-height: 1.35; font-weight: 700; outline: none; }
#trial-note { margin: 7px 20px 24px 0; color: #66728a; font-size: 13px; }
button, input, textarea { font: inherit; color: inherit; }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  transition: background .18s, color .18s;
}
button:focus-visible, .choices label:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
.dismiss { position: absolute; right: 21px; top: 23px; height: 34px; width: 34px; color: #62708d; border-radius: 50%; }
.dismiss:hover, .secondary:hover, .choices label:hover { background: #f3f6fc; }
form, .preview { display: grid; gap: 20px; }
legend, .field, .prompt-label { font-weight: 600; }
.choices { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 9px; }
.choices label {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 13px 0;
  border: 1px solid var(--edge);
  color: #52617d;
  border-radius: 12px;
  cursor: pointer;
}
.choices input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.choices .active, .samples [aria-pressed=true] { border-color: var(--accent); background: #eff3ff; color: #3456e9; font-weight: 600; }
.prompt-label { display: flex; align-items: center; justify-content: space-between; }
.reset { font-size: 13px; color: #69758c; font-weight: 400; }
.reset:hover, .agent :deep(svg) { color: var(--accent); }
input[type=text], textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 8px;
  border-radius: 10px;
  border: 1px solid var(--edge);
  padding: 10px 13px;
  line-height: 1.6;
  font-weight: 400;
  background: white;
  resize: vertical;
}
input[type=text]:focus, textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px #4264fa15; }
.actions { display: flex; gap: 12px; }
.action { min-height: 46px; flex: 1; border-radius: 12px; font-size: 15px; font-weight: 600; }
.primary { background: var(--accent); color: white; }
.primary:hover { background: #3153e5; }
.primary:disabled { opacity: .5; cursor: not-allowed; }
.secondary { border: 1px solid var(--edge); }
.samples { display: flex; gap: 8px; }
.samples button { font-size: 13px; border-radius: 18px; padding: 6px 14px; border: 1px solid var(--edge); }
.conversation { line-height: 1.7; overflow-wrap: anywhere; }
.question { max-width: 88%; margin-left: auto; background: #eef3ff; border-radius: 16px 4px 16px 16px; padding: 12px 16px; }
.agent { display: flex; align-items: center; gap: 7px; margin: 20px 0 7px; font-weight: 600; }
.answer { white-space: pre-line; }
@media (max-width: 520px) {
  .panel { padding: 24px 18px; }
  .dismiss { right: 12px; top: 20px; }
  h2 { font-size: 22px; }
  .choices { grid-template-columns: repeat(2, 1fr); }
  .choices label { flex-direction: row; justify-content: center; padding: 10px 0; }
  input[type=text], textarea { font-size: 16px; }
  form, .preview { gap: 16px; }
}
</style>
