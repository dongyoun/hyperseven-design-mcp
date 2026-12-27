#!/usr/bin/env node
// Finds HyperSeven Design on this computer and passes the command on to it.
// `install` puts the Linux build into a fixed folder. It is the only command that can download anything.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { PAGE, bundled, find, linuxDir, missing } from './find.mjs'

// The second address is a copy of the first. Some cloud machines open GitHub but not our site.
const LATEST = ['https://hypersevenlabs.com/latest-design.json', 'https://raw.githubusercontent.com/dongyoun/sejong/main/latest-design.json']
const app = find()
const args = process.argv.slice(2)
const fail = (text) => { console.error(text); process.exit(1) }

if (args[0] === 'install') await install().catch((e) => fail(e.message))
else if (args[0] === 'mcp') await import('./launch.mjs')
else if (args[0] === 'where') app ? console.log(app) : fail(missing())
else if (!app) fail(missing())
else {
  const child = spawn(app, args.length ? args : ['--help'], { stdio: 'inherit' })
  child.on('error', (e) => fail(`HyperSeven Design did not start: ${e.message}`))
  child.on('exit', (code) => process.exit(code ?? 1))
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s))
}

// Every way out is an error thrown to the caller, so that the clean-up below always runs.
async function install() {
  const stop = (text) => { throw new Error(text) }
  if (process.platform !== 'linux') stop(`This command is for Linux only. Get the app for macOS or Windows at ${PAGE}`)
  const arch = { x64: 'x64', arm64: 'arm64' }[process.arch]
  if (!arch) stop(`There is no Linux build for ${process.arch}. There is one for x64 and one for arm64.`)

  const fetched = async (url) => {
    let r
    try {
      r = await fetch(url)
      if (r.ok) return Buffer.from(await r.arrayBuffer())
    } catch (e) {
      // fetch ignores HTTPS_PROXY, curl uses it. Some cloud machines have no other way out.
      const curl = spawnSync('curl', ['-fsSL', url], { maxBuffer: 1e9 })
      if (curl.status === 0) return curl.stdout
      throw new Error(e.cause?.message ?? e.message)
    }
    throw new Error(`the answer was ${r.status}`)
  }
  const get = async (...urls) => {
    const failed = []
    for (const url of urls) {
      try { return await fetched(url) } catch (e) { failed.push(`Could not download ${url}: ${e.message}.`) }
    }
    stop(`${failed.join(' ')} Nothing was changed.`)
  }
  const here = bundled()
  let data
  if (!here) {
    const latest = JSON.parse(await get(...LATEST))
    const file = latest.linux?.[arch]?.tgz
    if (!file) stop(`${LATEST[0]} has no Linux build for ${arch}`)
    console.error(`HyperSeven Design ${latest.version} for Linux ${arch}, ${Math.round(file.size / 1e6)} MB`)
    data = await get(file.url)
    if (createHash('sha256').update(data).digest('hex') !== file.sha256) stop('The SHA-256 of the download does not match. Nothing was changed.')
  }

  // Unpack next to the target and start it once there. Only a copy that starts takes the place of the old one.
  mkdirSync(dirname(linuxDir), { recursive: true })
  const work = mkdtempSync(join(dirname(linuxDir), '.hyperseven-design-'))
  const next = join(work, 'new')
  const old = join(work, 'old')
  let version
  let keep = false
  try {
    if (here) {
      cpSync(here, next, { recursive: true })
    } else {
      writeFileSync(join(work, 'design.tar.gz'), data)
      mkdirSync(next)
      const tar = spawnSync('tar', ['-xzf', join(work, 'design.tar.gz'), '-C', next, '--strip-components', '1'], { encoding: 'utf8' })
      if (tar.status !== 0) stop(`tar could not unpack the download: ${why(tar)}. Nothing was changed.`)
    }
    const check = spawnSync(join(next, 'hyperseven-design'), ['--version'], { encoding: 'utf8' })
    if (check.status !== 0) stop(`The new version does not start on this computer: ${why(check)}. Nothing was changed.`)
    version = check.stdout.trim()

    const had = existsSync(linuxDir)
    if (had) renameSync(linuxDir, old)
    try {
      renameSync(next, linuxDir)
    } catch (e) {
      if (had) {
        try {
          renameSync(old, linuxDir)
        } catch {
          keep = true
          stop(`Could not put the new version in place: ${e.message}. Your previous version is in ${old}. Move it back to ${linuxDir}.`)
        }
      }
      stop(`Could not put the new version in place: ${e.message}. Nothing was changed.`)
    }
  } finally {
    if (!keep) rmSync(work, { recursive: true, force: true })
  }
  console.log(`${version} is in ${linuxDir}`)
}

function why(run) {
  return run.error?.message || run.stderr?.trim() || (run.signal ? `stopped by ${run.signal}` : `exit code ${run.status}`)
}
