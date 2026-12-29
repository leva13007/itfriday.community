// Shared by build-transcript.mjs and build-chat.mjs: reading stream pages and adding links to them.
import { readFileSync, writeFileSync } from 'node:fs'

export function streamInfo(path) {
  const src = readFileSync(path, 'utf8')
  const title = src.match(/^# #\d{3} — (.+)$/m)?.[1].replace(/\s+·\s+[^·]+$/, '')
  const id = src.match(/youtube\.com\/live\/([\w-]+)/)?.[1]
  if (!title || !id) throw new Error(`${path}: no H1 or youtube.com/live/ link`)
  // Chapters come from the timecode list: `- [0:03:03](…) — Title`
  const chapters = [...src.matchAll(/^- \[(\d+):(\d\d):(\d\d)\]\([^)]*\) — (.+)$/gm)]
    .map(([, h, m, s, name]) => ({ time: h * 3600 + m * 60 + +s, name }))
  return { title, id, chapters }
}

export const clock = (s) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
export const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/[\\`*_[\]#|~]/g, '\\$&').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;')
export const quoteless = (s) => s.replace(/"/g, '')

/** Adds a link line under the first of the `after` lines found on a stream page, unless the page already has `marker` */
export function addLink(path, marker, line, after) {
  const src = readFileSync(path, 'utf8')
  if (src.includes(marker)) return
  const anchor = after.map((re) => src.match(re)?.[0]).find(Boolean)
  if (!anchor) throw new Error(`${path}: no YouTube line`)
  writeFileSync(path, src.replace(anchor, () => `${anchor.trimEnd()}  \n${line}${anchor.endsWith('  ') ? '  ' : ''}`))
}
