#!/usr/bin/env node
// `pnpm chat [NNN …]` — builds live chat pages; without numbers, for every stream that has a saved chat.
//
// The chat is read from the private content repo next to this one: streams/NNN/chat/messages.json, made by its
// tools/fetch-chat.py (another location: CHATS_DIR=…). Streams without that file are skipped.
//
// Only screenshots left? Type them into chat/messages.txt instead, `@handle: text` per line; lines starting with #
// are not published. Such a page has no timecodes and no headings.
//
// Writes streams/NNN/chat.md (all messages, UA) and en/streams/NNN/chat.md (short page that links to it), and
// links them from the stream pages. Both are generated: to change what is published, edit chat/edit.txt next to
// messages.json and run again. One rule per line, times as in chat.md there:
//   hide @handle            all messages of this person
//   hide 0:38:41 @handle    one message
//   cut 0:00:00 0:05:30     this part was trimmed from the video: drop its messages, shift the later ones
//   # comment
//
// Headings are the timecodes of the stream page (`## Таймкоди`), only those during which someone wrote.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { addLink, clock, escape, quoteless, streamInfo } from './lib/stream-page.mjs'

const RAW = process.env.CHATS_DIR ?? '../it_community_stuff/streams'
const asked = process.argv.slice(2)
if (asked.some((n) => !/^\d{3}$/.test(n))) {
  console.error('Usage: pnpm chat [NNN …]')
  process.exit(1)
}

const LINK_AFTER = [/^\*\*(?:Транскрипт|Transcript):\*\*.*$/m, /^\*\*Twitch:\*\*.*$/m, /^\*\*YouTube:.*$/m]
const seconds = (t) => t.split(':').reduce((sum, part) => sum * 60 + +part, 0)

/** Applies edit.txt. A rule that matches nothing is an error: a typo must not publish what was meant to be hidden */
function applyEdits(messages, path) {
  if (!existsSync(path)) return messages
  const cuts = []
  let kept = messages
  readFileSync(path, 'utf8').split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    const fail = (why) => { throw new Error(`${path}:${i + 1}: ${why}: ${line}`) }
    const cut = line.match(/^cut\s+(\d+:\d\d:\d\d)\s+(\d+:\d\d:\d\d)$/)
    if (cut) {
      const [from, to] = [seconds(cut[1]), seconds(cut[2])]
      if (from >= to) fail('the end must be after the start')
      if (cuts.some((c) => from < c.to && c.from < to)) fail('overlaps another cut')
      cuts.push({ from, to })
      return
    }
    const hide = line.match(/^hide\s+(?:(\d+:\d\d:\d\d)\s+)?(\S.*)$/)
    if (!hide) fail('unknown rule')
    const hit = (m) => m.author === hide[2] && (!hide[1] || m.time === seconds(hide[1]))
    if (!messages.some(hit)) fail('no such message')
    kept = kept.filter((m) => !hit(m))
  })
  return kept
    .filter((m) => !cuts.some((c) => m.time >= c.from && m.time < c.to))
    .map((m) => ({ ...m, time: m.time - cuts.reduce((sum, c) => sum + (c.to <= m.time ? c.to - c.from : 0), 0) }))
}

/** Message text → markdown on one line; links stay clickable */
const markdown = (text) => text.replace(/\s+/g, ' ').split(/(https?:\/\/[^\s<>\p{Extended_Pictographic}]+)/u)
  .map((part, i) => {
    if (i % 2 === 0) return escape(part)
    const url = part.replace(/[.,;:!?)]+$/, '')
    return `[${escape(url)}](<${url.replace(/\\/g, '%5C').replace(/\{/g, '%7B').replace(/\}/g, '%7D').replace(/&/g, '&amp;')}>)${escape(part.slice(url.length))}`
  }).join('')

const HOST = '@zloyleva'

/** messages.txt → messages without time */
function readTyped(path) {
  return readFileSync(path, 'utf8').split(/\r?\n/).flatMap((line, i) => {
    if (!line.trim() || line.startsWith('#')) return []
    const m = line.match(/^(@\S+): (.+)$/)
    if (!m) throw new Error(`${path}:${i + 1}: expected "@handle: text"`)
    return [{ time: null, author: m[1], host: m[1] === HOST, text: m[2] }]
  })
}

function build(num, dir) {
  const ua = streamInfo(`streams/${num}.md`)
  const en = streamInfo(`en/streams/${num}.md`)
  const timed = existsSync(join(dir, 'messages.json'))
  const all = timed ? JSON.parse(readFileSync(join(dir, 'messages.json'), 'utf8')) : readTyped(join(dir, 'messages.txt'))
  // YouTube's own emoji have no Unicode character, only a name like :hand-pink-waving: — leave them out
  const messages = (timed ? applyEdits(all, join(dir, 'edit.txt')) : all)
    .map((m) => ({ ...m, text: m.text.replace(/:[a-z]+(?:-[a-z]+)+:/g, '').trim() })).filter((m) => m.text)
  if (!messages.length) return console.warn(`#${num}: no messages to publish — skipped`)

  let body = ''
  let last = null
  for (const m of messages) {
    const said = `**${escape(m.author)}**${m.host ? ' (ведучий)' : ''}: ${markdown(m.text)}\n`
    if (!timed) { body += `\n${said}`; continue }
    const chapter = ua.chapters.findLast((c) => c.time <= m.time) ?? ua.chapters[0]
    if (chapter && chapter !== last) { last = chapter; body += `\n## ${chapter.name} {#c-${chapter.time}}\n` }
    const at = `[${clock(m.time)}](https://www.youtube.com/watch?v=${ua.id}&t=${m.time}s)`
    body += `\n${at} ${said}`
  }

  mkdirSync(`streams/${num}`, { recursive: true })
  mkdirSync(`en/streams/${num}`, { recursive: true })

  // search: false — same as transcripts: chatter would drown real pages in the local search
  writeFileSync(`streams/${num}/chat.md`, `---
description: "Чат стріму ІТ П'ятниці #${num}: ${quoteless(ua.title)}. ${timed ? 'Повідомлення глядачів із таймкодами, що ведуть на момент у відео.' : 'Повідомлення глядачів під час ефіру.'}"
search: false
---

# Чат #${num} — ${ua.title}

[← Сторінка стріму](/streams/${num})

::: info Чат YouTube під час ефіру
${timed ? 'Повідомлення глядачів без редагування. Час ліворуч відкриває цей момент у відео.' : 'Чат цього стріму відновлено зі скріншотів: таймкодів немає, частини повідомлень може бракувати.'} Не хочете бачити тут своє повідомлення? Напишіть у [Telegram](https://t.me/+QRJNFfHaLxMwYzcy), приберемо.
:::
${body}`)

  writeFileSync(`en/streams/${num}/chat.md`, `---
description: "Live chat of IT Friday stream #${num}: ${quoteless(en.title)}. The messages are in Ukrainian${timed ? ', with timecodes that link to the video' : ''}."
search: false
---

# Live chat #${num} — ${en.title}

[← Stream page](/en/streams/${num})

The stream was in Ukrainian, so the chat is available in the original only. ${timed ? 'Every timecode opens that moment in the video.' : 'It was restored from screenshots, so there are no timecodes and some messages may be missing.'} Don't want your message here? Write to us on [Telegram](https://t.me/+QRJNFfHaLxMwYzcy) and we'll remove it.

[Read the live chat (in Ukrainian)](/streams/${num}/chat)
`)
  addLink(`streams/${num}.md`, `/streams/${num}/chat)`, `**Чат:** [повідомлення глядачів](/streams/${num}/chat)`, LINK_AFTER)
  addLink(`en/streams/${num}.md`, `/streams/${num}/chat)`, `**Live chat:** [viewers' messages](/en/streams/${num}/chat) (in Ukrainian)`, LINK_AFTER)
  console.log(`#${num}: ${messages.length} messages (${all.length - messages.length} not published) → streams/${num}/chat.md`)
}

const nums = asked.length ? asked : readdirSync('streams').filter((f) => /^\d{3}\.md$/.test(f)).map((f) => f.slice(0, 3)).sort()
for (const num of nums) {
  const dir = join(RAW, num, 'chat')
  if (['messages.json', 'messages.txt'].some((f) => existsSync(join(dir, f)))) build(num, dir)
  else if (asked.length) console.warn(`#${num}: no ${join(dir, 'messages.json')} — run tools/fetch-chat.py in the content repo first`)
}
