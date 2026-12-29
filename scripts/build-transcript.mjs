#!/usr/bin/env node
// `pnpm transcript [NNN …]` — builds transcript pages from YouTube auto-captions; without numbers, for every stream.
//
// Captions are read from the private content repo next to this one: streams/NNN/transcript/raw.uk-orig.json3
// (another location: TRANSCRIPTS_DIR=…). For some videos yt-dlp gets only an English machine translation
// (raw.en-orig), which is not a transcript. For those download the Ukrainian captions by hand (YouTube Studio →
// Subtitles → Download → .sbv) and save them as raw.uk.sbv. Streams with neither file are skipped.
//
// Writes streams/NNN/transcript.md (full text, UA) and en/streams/NNN/transcript.md (short page that links to it,
// so the language switcher doesn't lead to a 404), and links them from the stream pages.
// Both are generated: change this script, not the pages.
//
// Get the captions (run in streams/NNN/transcript/ of the content repo):
//   yt-dlp --skip-download --write-auto-subs --sub-langs '.*-orig' --sub-format json3 -o raw <youtube url>
//
// Headings are the timecodes of the stream page (`## Таймкоди`); without them, one heading per 10 minutes.
// Wording is kept as recognised. Removed: noise labels such as [прочищення горла] ([сміх] stays).
// Words YouTube masked as [ __ ] become […].

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RAW = process.env.TRANSCRIPTS_DIR ?? '../it_community_stuff/streams'
const asked = process.argv.slice(2)
if (asked.some((n) => !/^\d{3}$/.test(n))) {
  console.error('Usage: pnpm transcript [NNN …]')
  process.exit(1)
}

const SECTION = 600 // seconds per heading when the stream page has no timecodes
const SOFT = 70 // words: end the paragraph at the next sentence end
const HARD = 160 // words: end it anyway

function streamInfo(path) {
  const src = readFileSync(path, 'utf8')
  const title = src.match(/^# #\d{3} — (.+)$/m)?.[1].replace(/\s+·\s+[^·]+$/, '')
  const id = src.match(/youtube\.com\/live\/([\w-]+)/)?.[1]
  if (!title || !id) throw new Error(`${path}: no H1 or youtube.com/live/ link`)
  // Chapters come from the timecode list: `- [0:03:03](…) — Title`
  const chapters = [...src.matchAll(/^- \[(\d+):(\d\d):(\d\d)\]\([^)]*\) — (.+)$/gm)]
    .map(([, h, m, s, name]) => ({ time: h * 3600 + m * 60 + +s, name }))
  return { title, id, chapters }
}
const clock = (s) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/[\\`*_[\]#|~]/g, '\\$&').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;')

const clean = (s) => s.replace(/\[\s*__\s*\]/g, '[…]').replace(/\[(?!сміх\]|…\])[^\]]*\]/g, ' ')

/** Adds a transcript link under the video links of a stream page (once) */
function addLink(path, line) {
  const src = readFileSync(path, 'utf8')
  if (src.includes('/transcript)')) return
  const after = src.match(/^\*\*Twitch:\*\*.*$/m)?.[0] ?? src.match(/^\*\*YouTube:.*$/m)?.[0]
  if (!after) throw new Error(`${path}: no YouTube line`)
  writeFileSync(path, src.replace(after, () => `${after.trimEnd()}  \n${line}`))
}

/** Captions file → [{ time, word }], time in whole seconds */
function readWords(input) {
  const src = readFileSync(input, 'utf8')
  const chunks = [] // [{ time (ms), text }]
  if (input.endsWith('.sbv')) {
    const ms = (t) => { const [h, m, s] = t.split(':').map(Number); return (h * 3600 + m * 60 + s) * 1000 }
    for (const cue of src.replace(/\r/g, '').split(/\n{2,}/)) {
      const m = cue.match(/^\s*(\d+:\d\d:\d\d\.\d+),(\d+:\d\d:\d\d\.\d+)\n([\s\S]*)$/)
      if (!m) continue
      // SBV has no per-word times: spread the words evenly over the cue
      const [from, to] = [ms(m[1]), ms(m[2])]
      const parts = clean(m[3]).split(/\s+/).filter(Boolean)
      parts.forEach((text, i) => chunks.push({ time: from + ((to - from) * i) / parts.length, text }))
    }
  } else {
    for (const e of JSON.parse(src).events) {
      for (const s of e.segs ?? []) chunks.push({ time: e.tStartMs + (s.tOffsetMs ?? 0), text: clean(s.utf8) })
    }
  }
  return chunks.flatMap(({ time, text }) => text.split(/\s+/).filter(Boolean).map((word) => ({ time: Math.floor(time / 1000), word })))
}

function build(num, input) {
  const ua = streamInfo(`streams/${num}.md`)
  const en = streamInfo(`en/streams/${num}.md`)

  const words = readWords(input)

  // Words → paragraphs: a new one on every speaker change (`>>`) and in long monologues
  const paragraphs = []
  let current = null
  for (const { time, word } of words) {
    if (word === '>>') { current = { time: null, turn: true, words: [] }; paragraphs.push(current); continue }
    if (!current || current.words.length >= HARD || (current.words.length >= SOFT && /[.?!…]$/.test(current.words.at(-1)))) {
      current = { time: null, turn: false, words: [] }
      paragraphs.push(current)
    }
    current.time ??= time
    current.words.push(word)
  }

  // Headings: the chapters of the stream page, or one per SECTION if it has none yet
  const heading = (time) => {
    if (!ua.chapters.length) {
      const start = Math.floor(time / SECTION) * SECTION
      return `## ${clock(start)} {#t-${start / 60}}`
    }
    const chapter = ua.chapters.findLast((c) => c.time <= time) ?? ua.chapters[0]
    return `## ${chapter.name} {#c-${chapter.time}}`
  }
  let body = ''
  let last = null
  for (const p of paragraphs.filter((x) => x.words.length)) {
    const h = heading(p.time)
    if (h !== last) { last = h; body += `\n${h}\n` }
    const at = `[${clock(p.time)}](https://www.youtube.com/watch?v=${ua.id}&t=${p.time}s)`
    body += `\n${at} ${p.turn ? '— ' : ''}${escape(p.words.join(' '))}\n`
  }

  const quoteless = (s) => s.replace(/"/g, '')
  mkdirSync(`streams/${num}`, { recursive: true })
  mkdirSync(`en/streams/${num}`, { recursive: true })

  // search: false — hours of speech would bloat the local search index and drown other results
  writeFileSync(`streams/${num}/transcript.md`, `---
description: "Повний транскрипт стріму ІТ П'ятниці #${num}: ${quoteless(ua.title)}. Текст із таймкодами, що ведуть на момент у відео."
search: false
---

# Транскрипт #${num} — ${ua.title}

[← Сторінка стріму](/streams/${num})

::: info Автоматичні субтитри YouTube
Текст розпізнано автоматично й не вичитано: можливі помилки в іменах, термінах і репліках. ${paragraphs.some((p) => p.turn) ? 'Тире на початку абзацу означає, що змінився мовець. ' : ''}Час ліворуч відкриває цей момент у відео. Помітили помилку чи хочете щось прибрати? [Напишіть нам](/issues).
:::
${body}`)

  writeFileSync(`en/streams/${num}/transcript.md`, `---
description: "Transcript of IT Friday stream #${num}: ${quoteless(en.title)}. The full text is in Ukrainian, with timecodes that link to the video."
search: false
---

# Transcript #${num} — ${en.title}

[← Stream page](/en/streams/${num})

The stream was in Ukrainian, so the full transcript is available in Ukrainian only. It is based on YouTube's automatic captions, and every timecode opens that moment in the video.

[Read the full transcript (in Ukrainian)](/streams/${num}/transcript)
`)
  addLink(`streams/${num}.md`, `**Транскрипт:** [повний текст із таймкодами](/streams/${num}/transcript)`)
  addLink(`en/streams/${num}.md`, `**Transcript:** [full text with timecodes](/en/streams/${num}/transcript) (in Ukrainian)`)
  console.log(`#${num}: ${words.filter((w) => w.word !== '>>').length} words, ${paragraphs.length} paragraphs → streams/${num}/transcript.md`)
}

const nums = asked.length ? asked : readdirSync('streams').filter((f) => /^\d{3}\.md$/.test(f)).map((f) => f.slice(0, 3)).sort()
for (const num of nums) {
  const input = ['raw.uk-orig.json3', 'raw.uk.sbv'].map((f) => join(RAW, num, 'transcript', f)).find((f) => existsSync(f))
  if (input) build(num, input)
  else console.warn(`#${num}: no Ukrainian captions in ${join(RAW, num, 'transcript')} — skipped`)
}
