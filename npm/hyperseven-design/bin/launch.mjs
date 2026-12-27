// Starts the MCP server that is built into HyperSeven Design. It downloads nothing and sends nothing.
// If the app is missing, it answers with one tool that says where to get it.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { find, missing } from './find.mjs'

const app = find()

if (app) {
  // `mcp --app` works in the document that is open in the app, so the words after `mcp` go along.
  const child = spawn(app, ['mcp', ...process.argv.slice(3)], { stdio: 'inherit' })
  child.on('error', (e) => { console.error(`HyperSeven Design did not start: ${e.message}`); process.exit(1) })
  child.on('exit', (code) => process.exit(code ?? 1))
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s))
} else {
  const text = missing() + (process.platform === 'win32' ? '' : ' Then restart this session.')
  const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n')
  createInterface({ input: process.stdin }).on('line', (line) => {
    let m
    try { m = JSON.parse(line) } catch { return }
    if (m.id === undefined) return
    if (m.method === 'initialize')
      reply(m.id, { protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'hyperseven-design', version: JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version } })
    else if (m.method === 'tools/list')
      reply(m.id, { tools: [{ name: 'installation_status', title: 'Installation status', description: 'Reports whether HyperSeven Design is installed on this computer and where to get it.', inputSchema: { type: 'object', properties: {} }, annotations: { title: 'Installation status', readOnlyHint: true } }] })
    else if (m.method === 'tools/call') reply(m.id, { content: [{ type: 'text', text }] })
    else if (m.method === 'ping') reply(m.id, {})
    else process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } }) + '\n')
  })
}
