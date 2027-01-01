// node npm/build.mjs <folder>: makes the three npm packages of the current HyperSeven Design version.
// The two Linux packages hold the files of the published archives, unchanged, after a check of their SHA-256.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = resolve(process.argv[2] ?? 'npm-out')
const src = fileURLToPath(new URL('./hyperseven-design', import.meta.url))
const licence = fileURLToPath(new URL('./linux/LICENSE', import.meta.url))
const work = mkdtempSync(join(tmpdir(), 'design-npm-'))
const run = (cmd, args, opt) => { const r = spawnSync(cmd, args, { encoding: 'utf8', ...opt }); if (r.status !== 0) throw new Error(`${cmd}: ${r.error ?? r.stderr}`); return r.stdout }
const pack = (dir) => console.log(run('npm', ['pack', '--silent', '--pack-destination', out], { cwd: dir }).trim())
const get = async (url) => { const r = await fetch(url, { headers: { 'user-agent': 'hyperseven-npm-build' } }); if (!r.ok) throw new Error(`${url}: ${r.status}`); return Buffer.from(await r.arrayBuffer()) }
const same = { homepage: 'https://hypersevenlabs.com/en/design', repository: { type: 'git', url: 'git+https://github.com/dongyoun/hyperseven-design-mcp.git', directory: 'npm' }, bugs: { email: 'hypersevenlabs@gmail.com' }, author: 'HyperSeven Labs' }

mkdirSync(out, { recursive: true })
const latest = JSON.parse(await get('https://hypersevenlabs.com/latest-design.json'))
const version = latest.version
const optionalDependencies = {}
for (const cpu of ['x64', 'arm64']) {
  const { url, sha256 } = latest.linux[cpu].tgz
  if (!url.startsWith(`https://github.com/dongyoun/hyperseven-design/releases/download/v${version}/`)) throw new Error(`${url} is not a release file of version ${version}`)
  const data = await get(url)
  if (createHash('sha256').update(data).digest('hex') !== sha256) throw new Error(`SHA-256 of ${url}`)
  const name = `hyperseven-design-linux-${cpu}`
  const dir = join(work, name)
  mkdirSync(dir)
  writeFileSync(join(work, 'a.tgz'), data)
  run('tar', ['-xzf', join(work, 'a.tgz'), '-C', dir, '--strip-components', '1'])
  if (!existsSync(join(dir, 'LICENSE'))) { // the 0.9 archives have the licences of the parts, not our own
    if (!version.startsWith('0.')) throw new Error(`no LICENSE in ${url}`)
    cpSync(licence, join(dir, 'LICENSE'))
  }
  writeFileSync(join(dir, 'README.md'), `# ${name}\n\nThe command line and MCP server of [HyperSeven Design](https://hypersevenlabs.com/en/design) ${version} for Linux ${cpu}. One static program: it needs no fonts and no graphics driver.\n\nYou do not install this package yourself. [hyperseven-design](https://www.npmjs.com/package/hyperseven-design) brings it along: \`npx -y hyperseven-design --help\`.\n\nThe program is the one in ${url}\n\nThe licence is in LICENSE, and those of the open-source parts are in THIRD-PARTY-LICENSES.txt.\n\n본 제품은 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. This product was developed with reference to Hancom's published HWP document file format.\n`)
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, version, description: `HyperSeven Design command line and MCP server for Linux ${cpu}. Installed by the hyperseven-design package.`, os: ['linux'], cpu: [cpu], ...same, license: 'SEE LICENSE IN LICENSE' }, null, 2) + '\n')
  pack(dir)
  optionalDependencies[name] = version
}
const dir = join(work, 'hyperseven-design')
cpSync(src, dir, { recursive: true })
const p = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
// The launcher has the version of the app. A correction between two versions of the app is written in its package.json as 0.9.0-1.
const own = p.version.startsWith(`${version}-`) ? p.version : version
writeFileSync(join(dir, 'package.json'), JSON.stringify({ ...p, version: own, ...same, optionalDependencies }, null, 2) + '\n')
pack(dir)
rmSync(work, { recursive: true, force: true })
