// Where HyperSeven Design is on this computer. Both the command line and the MCP launcher look here.
import { existsSync, lstatSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const PAGE = 'https://hypersevenlabs.com/en/design'
export const linuxDir = join(homedir(), '.local/opt/hyperseven-design')

// On Linux the program is an npm package of its own, and npm installs the one for this processor together with this launcher.
export function bundled() {
  if (process.platform !== 'linux') return
  try { return dirname(createRequire(import.meta.url).resolve(`hyperseven-design-linux-${process.arch}/package.json`)) } catch {}
}

const local = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local')

// The Microsoft Store puts an alias in one place for every version. existsSync says no to such an alias, lstatSync sees it.
function store() {
  if (process.platform !== 'win32') return
  const alias = join(local, 'Microsoft', 'WindowsApps', 'hyperseven-design.exe')
  try { lstatSync(alias); return alias } catch {}
}

export function find() {
  const folders = {
    darwin: ['/Applications', join(homedir(), 'Applications')].map((d) => join(d, 'HyperSeven Design.app/Contents/MacOS')),
    win32: [join(local, 'Programs', 'HyperSeven Design')],
    linux: [bundled(), linuxDir],
  }[process.platform] ?? []
  const name = process.platform === 'win32' ? 'hyperseven-design.exe' : 'hyperseven-design'
  return [process.env.HYPERSEVEN_DESIGN, ...folders.filter(Boolean).map((d) => join(d, name))].find((p) => p && existsSync(p)) ?? store()
}

export function missing() {
  const needs = { darwin: 'macOS 12 or later', win32: 'Windows 10 or 11, x64' }[process.platform]
  if (needs) return `HyperSeven Design is not installed on this computer. After asking the person, get the app at ${PAGE} (${needs}) or follow section 1 of https://hypersevenlabs.com/design/agents.md .`
  if (process.platform === 'linux') return 'The Linux program of HyperSeven Design is not here: npm left its package out. After asking the person, run `npx -y hyperseven-design install` (about 30 MB) to put it into ~/.local/opt/hyperseven-design.'
  return `HyperSeven Design does not run on this system. It runs on macOS 12 or later, Windows 10 and 11 (x64) and, without a window, on Linux (x64 and arm64). See ${PAGE}`
}
