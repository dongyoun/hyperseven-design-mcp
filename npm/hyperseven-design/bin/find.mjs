// Where HyperSeven Design is on this computer. Both the command line and the MCP launcher look here.
import { existsSync } from 'node:fs'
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

export function find() {
  const folders = {
    darwin: ['/Applications', join(homedir(), 'Applications')].map((d) => join(d, 'HyperSeven Design.app/Contents/MacOS')),
    linux: [bundled(), linuxDir],
  }[process.platform] ?? []
  return [process.env.HYPERSEVEN_DESIGN, ...folders.filter(Boolean).map((d) => join(d, 'hyperseven-design'))].find((p) => p && existsSync(p))
}

export function missing() {
  if (process.platform === 'darwin') return `HyperSeven Design is not installed on this computer. After asking the person, get the app at ${PAGE} (macOS 12 or later) or follow section 1 of https://hypersevenlabs.com/design/agents.md .`
  if (process.platform === 'linux') return 'The Linux program of HyperSeven Design is not here: npm left its package out. After asking the person, run `npx -y hyperseven-design install` (about 30 MB) to put it into ~/.local/opt/hyperseven-design.'
  return `HyperSeven Design does not run on this system. It runs on macOS 12 or later and, without a window, on Linux (x64 and arm64). See ${PAGE}`
}
