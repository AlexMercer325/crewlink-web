<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ArrowRight, CircleCheck } from '@lucide/vue'
import DialogFrame from './DialogFrame.vue'

const emit = defineEmits<{ close: [] }>()
const form = reactive({ name: '', company: '', phone: '', message: '', consent: false })
const pending = ref(false)
const done = ref(false)
const error = ref('')

async function submit() {
  if (pending.value) return
  error.value = ''
  if (!form.name.trim()) {
    error.value = '请输入姓名。'
    return
  }
  pending.value = true
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
      signal: AbortSignal.timeout(12000)
    })
    const result = await response.json()
    if (response.ok && result.ok) done.value = true
    else error.value = result.error || '提交失败，请稍后重试。'
  } catch {
    error.value = '暂时无法连接留言服务，请稍后重试。'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <DialogFrame title="联系我们" @close="emit('close')">
    <div v-if="done" class="confirmation" role="status">
      <CircleCheck :size="50" />
      <h3>留言已收到</h3>
      <p>感谢你对 CrewLink 的关注，咨询信息已保存。</p>
      <button class="cta blue" @click="emit('close')">完成</button>
    </div>
    <form v-else @submit.prevent="submit">
      <p>留下联系方式，和我们聊聊你想交给智能体的工作。</p>
      <label>姓名<input v-model="form.name" name="name" autocomplete="name" required maxlength="40" placeholder="你的称呼" /></label>
      <label>手机号码
        <input v-model.trim="form.phone" name="phone" type="tel" autocomplete="tel-national" required
          pattern="1[3-9][0-9]{9}" title="请填写有效的 11 位中国大陆手机号码" maxlength="11" placeholder="11 位中国大陆手机号码" />
      </label>
      <label>公司名称<span>（选填）</span><input v-model="form.company" name="company" autocomplete="organization" maxlength="80" placeholder="你所在的公司" /></label>
      <label>咨询内容<span>（选填）</span><textarea v-model="form.message" rows="3" maxlength="500" placeholder="例如，想让智能体处理售后问题"></textarea></label>
      <label class="consent"><input v-model="form.consent" required type="checkbox" />我同意 CrewLink 保存上述信息，仅用于回复本次咨询。</label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="cta blue" type="submit" :disabled="pending">{{ pending ? '提交中…' : '提交留言' }} <ArrowRight :size="17" /></button>
    </form>
  </DialogFrame>
</template>
<style scoped>
form { display:grid; gap:16px; }
form > p:first-child { margin-top:-10px; }
label { font-size:14px; font-weight:550; }
span,p,.consent { font-size:14px; color:var(--body); font-weight:400; }
input:not([type=checkbox]),textarea { width:100%; display:block; padding:10px 12px; border:1px solid #dbe2ee; border-radius:10px; margin-top:6px; font-weight:400; resize:vertical; }
input:focus,textarea:focus { outline:2px solid var(--blue); outline-offset:0; }
.consent { display:flex; align-items:flex-start; gap:8px; font-size:13px; cursor:pointer; }
input[type=checkbox] { accent-color:var(--blue); flex:none; margin:2px 0 0; width:16px; height:16px; }
.error { color:#bb323a; }
.cta { width:100%; border-radius:12px; min-height:46px; font-size:16px; }
.cta:disabled { opacity:.65; }
.confirmation { text-align:center; padding-top:10px; }
.confirmation > svg { margin:auto; color:var(--blue); }
h3 { margin:20px 0 8px; font-size:21px; }
.confirmation p { margin-bottom:34px; }
</style>
