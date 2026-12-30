import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'

export const name = 'dsh-pdf-table'
export const inject = ['tools']

/** Local write root: `$DSH_PDF_TABLE_HOME`, else `$DSH_HOME/dsh-pdf-table`. */
export function resolveBaseDir(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.DSH_PDF_TABLE_HOME?.trim()
  if (override) return override
  const dshHome = env.DSH_HOME?.trim()
  return path.join(dshHome || process.cwd(), 'dsh-pdf-table')
}

/** Read roots: `$DSH_PDF_TABLE_INPUT_ROOTS` (path-delimited), else the current working directory. */
export function resolveInputRoots(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.DSH_PDF_TABLE_INPUT_ROOTS?.trim()
  const parts = raw ? raw.split(path.delimiter) : [process.cwd()]
  return parts.map((part) => part.trim()).filter((part) => part !== '').map((part) => path.resolve(part))
}

/** Page cap: `$DSH_PDF_TABLE_MAX_PAGES`, default 1000. */
export function resolveMaxPages(env: NodeJS.ProcessEnv = process.env): number {
  const parsed = Number(env.DSH_PDF_TABLE_MAX_PAGES)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1000
}

export async function apply(ctx: Context): Promise<void> {
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const registerTools = () => {
    const disposers = createTools({ baseDir: resolveBaseDir(), inputRoots: resolveInputRoots(), maxPages: resolveMaxPages() }).map((tool) => ctx.tools.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-pdf-table: tools')
  else registerTools()
}
