// Runs scripts/remove-bg.py with the project's Python venv (or $FOXBOWL_PYTHON / python as fallback).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export function pythonBin() {
  const venv = process.platform === 'win32' ? join(ROOT, '.venv', 'Scripts', 'python.exe') : join(ROOT, '.venv', 'bin', 'python')
  return process.env.FOXBOWL_PYTHON || (existsSync(venv) ? venv : 'python')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = spawnSync(pythonBin(), [join(ROOT, 'scripts', 'remove-bg.py'), ...process.argv.slice(2)], { stdio: 'inherit' })
  process.exit(r.status ?? 1)
}
