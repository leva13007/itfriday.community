# Changelog

Versioning: `1.<stream>.<patch>` — see "Versioning" in `CLAUDE.md`.
Newest first. Not published on the site (`srcExclude`).

## 1.34.0 — 2026-12-31

### Added
- Stream #034 announce (1 Jan 2027): solo holiday episode «13 планів на 2027» / “13 Plans for 2027” (UA + EN, `community`), cover `034.png` + `034.webp`
- Speaker profile `oleh-levchenko`: #034 appearance row

### Changed
- Home CTA, schedule page and the St. Nicholas letters post (UA + EN): 1 Jan is live, letters accepted until that stream starts
- Stream #001 (UA + EN): host experience line — 9+ years in development, 7+ of them with JavaScript

## 1.33.7 — 2026-12-29

### Added
- Live chat pages for streams #031 and #032 (UA, short EN pages), restored from screenshots: no timecodes, some messages may be missing
- `pnpm chat`: also builds pages from a hand-typed `chat/messages.txt`

## 1.33.6 — 2026-12-29

### Added
- Live chat pages for streams #006, #010 and #011 (UA, short EN pages), linked from the stream pages

## 1.33.5 — 2026-12-29

### Added
- Live chat page for stream #033 (`/streams/033/chat`, UA): viewers' messages with timecodes that open that moment in the video. EN has a short page that links to it. Linked from the stream page; excluded from the site search
- `pnpm chat [NNN …]` (`scripts/build-chat.mjs`): builds these pages from chats saved in the content repo

### Changed
- `scripts/lib/stream-page.mjs`: code shared by the transcript and chat scripts

## 1.33.4 — 2026-12-29

### Added
- Key takeaways (8 per stream) and timecodes linked to the video for all 33 streams, UA + EN
- Transcript pages: topic headings instead of 10-minute blocks, taken from the timecodes on the stream page

### Changed
- #001–#004, #006–#008: takeaways rewritten from the recordings; #001 and #002 also got new timecodes
- #003, #006, #007, #008: new page descriptions

## 1.33.3 — 2026-12-29

### Added
- Full transcripts of all 33 streams (`/streams/NNN/transcript`, UA): YouTube auto-captions split into paragraphs, every timecode opens that moment in the video. EN has a short page that links to the Ukrainian text. Linked from every stream page; excluded from the site search
- `pnpm transcript [NNN …]` (`scripts/build-transcript.mjs`): builds these pages from raw captions (`.json3` or `.sbv`)

## 1.33.2 — 2026-12-27

### Changed
- Stream #033 (UA + EN): real duration added, planned length on the format line replaced with the actual one

## 1.33.1 — 2026-12-27

### Changed
- Streams #029–#032 (UA + EN): real durations added, planned length on the format line replaced with the actual one

## 1.33.0 — 2026-12-23

### Added
- Stream #033 announce (25 Dec 2026): solo holiday episode «Наш 2026 в IT» / “Our 2026 in IT” (UA + EN, `community`), cover `033.png` + `033.webp`
- Speaker profile `oleh-levchenko`: #033 appearance row

### Changed
- Home CTA, schedule page and the St. Nicholas letters post (UA + EN): 25 Dec is live instead of pre-recorded, wishes moved to 1 Jan, letters accepted until the stream starts (was 22 Dec)

## 1.32.1 — 2026-12-18

### Fixed
- Speakers page (UA + EN): the stream count used the build time, so a stream that ended after the last deploy wasn't counted until the next one (Andrii Tkach had no badge after #032). It now uses the visitor's clock, like the home page

### Added
- `AGENTS.md`: a pointer to `CLAUDE.md` for other coding agents, excluded from the site build

### Changed
- `CLAUDE.md`: when to list the host as a participant; issue channels, folder structure and table rules brought up to date

## 1.32.0 — 2026-12-13

### Added
- Stream #032 announce (18 Dec 2026): Andrii Tkach — «Один API на C#, Node.js, Go і Rust: з чого почати бекенд» / “One API in C#, Node.js, Go and Rust: Where to Start with Backend” (UA + EN, `backend`), links to RefTodoApi and itfriday-stories, cover `032.png` + `032.webp`
- New speaker profile `andrii-tkach` (UA + EN): photo, bio, #032 appearance row; added to the speakers list

## 1.31.1 — 2026-12-09

### Added
- Post «Святкові п'ятниці: пишіть листи Миколаю» / “Holiday Fridays: write a letter to St. Nicholas” (UA + EN, `community`): holiday episodes on 25 Dec (2026 recap + wishes) and 1 Jan (2027 plans), Google Form for community letters, deadline 22 Dec
- Home CTA and schedule page (UA + EN): holiday-episodes note linking to the post

## 1.31.0 — 2026-12-09

### Added
- Stream #031 announce (11 Dec 2026): Yuliia Kaiunko, Part 2 — «Чому вас не наймають» / “Why Aren't You Getting Hired” (UA + EN), links back to #025, Twitch line, cover `031.png` + `031.webp`
- Speaker profiles `yuliia-kaiunko` and `oleh-levchenko`: #031 appearance rows

## 1.30.2 — 2026-12-07

### Added
- Post «Як встановити Plane на Mac» / “How to install Plane on Mac” (UA + EN): text companion to the second Lego video (youtu.be/NSJ-U7WGG1s) — why Plane vs Jira/Trello (incl. Plane as a learning sandbox for PM/QA/BA and a playground for AI automation via REST API + MCP, and an honest downsides list), setup.sh Install/Start, plane.env, first workspace/project/board, managing Plane, cheat sheet, troubleshooting; `image:` = video thumbnail

### Changed
- Docker post (UA + EN): “What's next” now links to the Plane post instead of a placeholder

## 1.30.1 — 2026-12-02

### Added
- Post «Як я перестав підганяти CV вручну» / “How I stopped tailoring my CV by hand” (UA + EN): the story of cv-pdf-generator v1 (local Node.js + Puppeteer) and v2 (in-browser, GitHub Pages), how to use v2, what's under the hood
- Screenshot of CV PDF Generator 2: `public/posts/cv-pdf-generator-2.webp` (shown on the page) + `.png` (link-preview `image:`)

## 1.30.0 — 2026-11-29

### Added
- Stream #030 announce (4 Dec 2026): Serhii Lytvyn — “Senior in Code, Junior on the Call”, live demo of techspeak.app (UA + EN), cover `030.png` + `030.webp`
- Speaker profile `serhii-lytvyn`: #030 appearance row, “Workplace English” topic

## 1.29.9 — 2026-11-29

### Added
- Posts can set their own link-preview image: optional `image:` in frontmatter (`/public` path or https URL) becomes `og:image` instead of the generic card
- Docker on Mac post (UA + EN) uses its YouTube video thumbnail as the preview

## 1.29.8 — 2026-11-29

### Added
- Post «Як встановити Docker на Mac» / “How to install Docker on Mac” (UA + EN): text companion to the first Lego tutorial video (youtu.be/xXowHf1yu5M) — embedded video, step-by-step install, command cheat sheet, troubleshooting, link-out to the Lego series

## 1.29.7 — 2026-11-28

### Changed
- Streams, Speakers and Posts index pages use the same 1024 px content column as the home page instead of the default 752–784 px doc width (`pageClass: page-wide` + CSS in `style.css`, UA + EN)

## 1.29.6 — 2026-11-28

### Fixed
- Empty right-hand outline column (`.aside`) no longer eats ~256 px on wide screens on pages with no `##` headings: `aside: false` on Streams, Speakers, Posts and Wiki index pages (UA + EN)

## 1.29.5 — 2026-11-27

### Added
- Twitch (twitch.tv/zloyleva — streams are simulcast there): header social icon, "Де нас знайти" / "Where to find us" card on the home page, About and Schedule pages, `**Twitch:**` line on stream #029 (UA + EN)
- `CLAUDE.md`: every stream page gets a Twitch line after the YouTube one

## 1.29.4 — 2026-11-27

### Changed
- Positioning: IT Friday is stated as an independent project with no ties to any other community or meetup. All mentions of a third-party meetup removed from the site (footer tagline, About, Mission, Governance, stream #001, internal notes); About and Mission get an explicit independence paragraph, the section is renamed "Передісторія" / "Background" (UA + EN)

## 1.29.3 — 2026-11-27

### Changed
- Stream #029: Oleh Talanov can't join; the stream becomes an open conversation with the audience (solo + Discord voice room). Same topic, new description and format line (UA + EN)
- Speaker profiles: #029 removed from Oleh Talanov; Oleh Levchenko's #029 role changed Interviewer → Speaker
- Stream #029 cover (`029.png` + `029.webp`): new thumbnail for the open-mic format

## 1.29.2 — 2026-11-27

### Fixed
- Home: next-stream countdown gets a "Старт через" / "Starts in" prefix, chips stay on one line (`&nbsp;`) and are vertically centered

## 1.29.1 — 2026-11-27

### Added
- Data-driven home page: HomeHero, HomeTopics, HomeLatest, HomeCommunity (guest stories), HomeUpdates (posts loader), HomeCta
- Stream `topic:` frontmatter (validated at build) and `<StreamArchive />` with a topic filter on `/streams/`
- Site footer (Schedule, Become a speaker, Wiki, Issues); top nav shortened
- Share cards `og-image.png` / `og-image-en.png`, `apple-touch-icon.png`
- `pnpm durations` / `pnpm durations:sync` (`scripts/fetch-durations.mjs`)

### Removed
- HomeSpeakers block on the home page

## Before 1.29.1

No changelog — see `git log` (stream #001 → #029).
