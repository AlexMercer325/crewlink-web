import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, readFile, rmdir, unlink } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

test('留言仅在联系方式和授权均有效时保存', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'crewlink-test-'))
  const path = join(directory, 'inquiries.jsonl')
  process.env.CREWLINK_DATA_DIR = directory
  const { contactApi } = await import('./contact.mjs')
  const server = createServer((req, res) => contactApi(req, res, () => res.writeHead(404).end()))
  t.after(async () => {
    server.close()
    await unlink(path).catch(e => { if (e.code !== 'ENOENT') throw e })
    await rmdir(directory)
  })

  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const endpoint = 'http://127.0.0.1:' + server.address().port + '/api/contact'
  const data = { name: ' 测试 ', phone: '13900000000', message: '咨询模板', consent: true }
  async function submit(fields) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, ...fields }),
    })
    assert.equal((await response.json()).ok, response.status === 201)
    return response.status
  }
  assert.equal((await fetch(endpoint)).status, 405)
  for (const invalid of [{ name: '  ' }, { phone: '123' }, { message: 'a'.repeat(501) }, { consent: false }]) {
    assert.equal(await submit(invalid), 400)
  }
  await assert.rejects(readFile(path), { code: 'ENOENT' })
  assert.equal(await submit({}), 201)
  const saved = JSON.parse(await readFile(path, 'utf8'))
  assert.equal(saved.name, '测试')
  assert.equal(saved.message, data.message)
  assert.equal(saved.phone, data.phone)
})
