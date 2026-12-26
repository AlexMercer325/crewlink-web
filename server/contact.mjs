import { appendFile, mkdir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isAbsolute, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../', import.meta.url))
const storage = process.env.CREWLINK_DATA_DIR || join(homedir(), '.crewlink')
const bodyLimit = 8192

function outsideProject(root, directory) {
  const path = relative(root, directory)
  return isAbsolute(directory) && (isAbsolute(path) || path === '..' || path.startsWith('..' + sep))
}

async function saveInquiry(fields) {
  // Keep contact data out of the Vite workspace and the public build, even via a symlink.
  if (!outsideProject(project, storage)) throw new Error('Invalid data directory')
  await mkdir(storage, { recursive: true, mode: 0o700 })
  const directory = await realpath(storage)
  if (!outsideProject(await realpath(project), directory)) throw new Error('Invalid data directory')

  const record = { createdAt: new Date().toISOString(), ...fields }
  await appendFile(join(directory, 'inquiries.jsonl'), JSON.stringify(record) + '\n', { mode: 0o600 })
}

export async function contactApi(req, res, next) {
  if (req.url?.split('?', 1)[0] !== '/api/contact') return next()

  function reply(status, error) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(error ? { ok: false, error } : { ok: true }))
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(405, '请使用 POST 提交留言。')
  }
  const { origin, host } = req.headers
  if (origin && origin !== `https://${host}` && origin !== `http://${host}`) {
    return reply(403, '请在本站提交留言。')
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply(415, '请提交 JSON 格式的数据。')
  }

  let data
  try {
    const chunks = []
    let bytes = 0
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length
      if (bytes > bodyLimit) {
        req.resume()
        return reply(413, '提交内容过长，请精简后重试。')
      }
      chunks.push(chunk)
    }
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return reply(400, '无法读取提交内容，请检查后重试。')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, '请填写联系信息。')

  const clean = (value = '') => typeof value === 'string' ? value.trim() : null
  const name = clean(data.name)
  const phone = clean(data.phone)
  const company = clean(data.company)
  const message = clean(data.message)
  if (!name || name.length > 40) return reply(400, '请填写姓名，最多 40 个字符。')
  if (!phone || !/^1[3-9]\d{9}$/.test(phone)) return reply(400, '请填写有效的 11 位手机号。')
  if (company === null || company.length > 80) return reply(400, '公司名称最多 80 个字符。')
  if (message === null || message.length > 500) return reply(400, '留言最多 500 个字符。')
  if (data.consent !== true) return reply(400, '请先同意使用联系信息。')

  try {
    await saveInquiry({ name, phone, company, message, consent: true })
  } catch {
    return reply(500, '暂时无法保存留言，请稍后重试。')
  }
  reply(201)
}
