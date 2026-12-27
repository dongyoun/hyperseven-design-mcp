// node mcp.mjs [status] <command> [arguments]: connects to the server like an AI app does and makes a page with it.
// With "status" it expects the answer of the launcher when the app is not there.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
const status = args[0] === 'status' && args.shift()
// On Windows npx is a script, and only a shell can start it.
const p = spawn(args[0], args.slice(1), { stdio: ['pipe', 'pipe', 'inherit'], shell: process.platform === 'win32' && args[0] === 'npx' })
setTimeout(() => { console.error('no answer in 120 seconds'); process.exit(1) }, 120_000).unref()
const waiting = new Map()
createInterface({ input: p.stdout }).on('line', (l) => { const m = JSON.parse(l); waiting.get(m.id)?.(m) })
let id = 0
const ask = (method, params = {}) => new Promise((ok) => { waiting.set(++id, ok); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n') })
const call = async (name, a) => { const { result, error } = await ask('tools/call', { name, arguments: a }); assert(!error && !result.isError, JSON.stringify(error ?? result)); return result.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n') }

const { result } = await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } })
p.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
const tools = (await ask('tools/list')).result.tools.map((t) => t.name)
console.log(result.serverInfo.name, result.serverInfo.version, tools.join(' '))
if (status) {
  assert.deepEqual(tools, ['installation_status'])
  console.log(await call('installation_status', {}))
} else {
  assert(tools.length >= 13 && tools.includes('design_apply'), 'tools are missing')
  const path = join(mkdtempSync(join(tmpdir(), 'design-')), 'a.ond')
  await call('design_new', { path })
  const seen = await call('design_preview', { path, ops: [{ op: 'add_text', x: '20mm', y: '20mm', w: '170mm', h: '40mm', text: 'Hello', size: '40pt' }] })
  await call('design_apply', { path, proposal_id: JSON.parse(seen).proposal_id })
  await call('design_export', { path, out: path + '.pdf' })
  assert(existsSync(path + '.pdf') && statSync(path + '.pdf').size > 1000)
  console.log('made a page and a PDF over MCP')
}
p.kill()
process.exit(0)
