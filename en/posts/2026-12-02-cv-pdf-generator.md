---
title: "How I stopped tailoring my CV by hand"
description: "A Markdown-to-PDF CV generator: from a local Node.js script with Puppeteer to a free site on GitHub Pages that runs entirely in the browser."
date: 2026-12-02
tags: [tech, career]
image: /posts/cv-pdf-generator-2.png
---

# How I stopped tailoring my CV by hand: from a Node.js script to a site on GitHub Pages

_Oleh Levchenko · IT Friday · December 2026_

I built a free CV generator that runs right in your browser: you write your CV in Markdown, watch a live A4 preview, and save it as a PDF. Here it is: [leva13007.github.io/cv-pdf-generator-2](https://leva13007.github.io/cv-pdf-generator-2/). Below is how I got there and why there are two versions.

<img src="/posts/cv-pdf-generator-2.webp" width="1380" height="862" alt="CV PDF Generator: a Markdown editor on the left and a live A4 preview of the CV with a page counter on the right" style="width: 100%; height: auto; margin: 16px 0; border-radius: 8px;">

## Where it started

Since spring I've been running streams where I look for a job live: applying to vacancies, going through rejections, preparing for interviews. One thing kept coming up: I had to tailor my CV for every vacancy. Move AWS higher for one, React for another, cut something so it all fits on one page.

Editing it in Word or Google Docs got old fast. The layout breaks, there are piles of versions, and you lose track of which one is the latest. I wanted my CV to be a plain text file that's easy to copy and compare, with the PDF built from it automatically.

## Version 1: Node.js, Puppeteer and a live preview

I threw together [cv-pdf-generator](https://github.com/leva13007/cv-pdf-generator) for myself. The CV lives in `cv.md`, and a script turns it into an A4 PDF.

How it works:

- markdown-it renders the Markdown into an HTML template with an A4 page.
- A local server on port 3000 shows the preview. Every time you save the `.md`, the CSS or the template, the page reloads itself (chokidar + WebSocket).
- A dashed red line marks the A4 boundary, so you see straight away what spilled onto page two.
- `npm run pdf` launches headless Chrome through Puppeteer and saves a PDF that matches the preview exactly.

It also has tests on Node.js's built-in test runner. One of them checks that every `cv*.md` in the repo fits on one page. I keep a separate file per direction (`cv_FS.md`, `cv_BE.md`), and a plain `git diff` shows how they differ.

That was enough for me. But when people on the stream asked whether they could use it too, the answer was clearly no:

- You need Node.js 22.12+, `git clone` and `npm install`, which also downloads Chrome for Puppeteer.
- The look only changes through `style.css`. Without CSS you can't adjust anything.
- Even for me, with everything set up, one CV took 15–20 minutes. Most of that went on tweaking CSS.

So it was a tool for a developer happy to dig into code. It didn't work for someone who just needs a job.

## Version 2: everything in the browser

That's why [cv-pdf-generator-2](https://github.com/leva13007/cv-pdf-generator-2) exists. The main requirement was simple: open the site, get a PDF. No install, no accounts, no server. It's a static site on [GitHub Pages](https://leva13007.github.io/cv-pdf-generator-2/).

What it does:

- A Markdown editor on the left (CodeMirror 6), a live A4 preview on the right.
- Red lines at every page boundary and a page counter.
- A Style panel: font sizes (name, headings, body text), spacing between blocks, page margins. No CSS needed.
- Open your own `.md` with the file picker or just drag it onto the page. First-time visitors see an example CV.
- Your text and settings autosave to localStorage, and the Download .md button gives you the file back.
- Print / Save as PDF prints only the CV page. The PDF has real, selectable text, not an image.
- Dark mode for the editor, following your system setting. The CV itself always stays white.

A word on privacy: everything runs in your browser. Files are read locally, nothing is uploaded, and there's no analytics. That matters for a document with your phone number and email on it.

| | Version 1 | Version 2 |
| --- | --- | --- |
| Getting started | Node.js 22.12+, clone, npm install | Open a link |
| How the PDF is made | Puppeteer (headless Chrome) | The browser's print dialog |
| Changing the look | Edit `style.css` | Style panel |
| Where the CV lives | Files on disk, git | localStorage + Download .md |
| Who it's for | Me | Everyone |

## How to make your own CV

First, the format. The generator expects this Markdown structure:

```markdown
# Jane Doe
## Senior Software Engineer
London, UK  |  jane@example.com  |  github.com/janedoe

## Summary

A short paragraph about you.

## Experience

### Senior Engineer — Acme Corp _Jan 2022 – Present_

* What you did and the impact it had
* Another achievement
```

- `# Name` must be followed immediately by `## Job title`: the second element on the page is styled as the subtitle.
- In `### Role — Company _dates_`, the italic dates are pushed to the right edge.
- Raw HTML in the Markdown isn't rendered, it's escaped. Full URLs (`https://…`) and emails become links automatically.

The same cheat sheet is in the app, under Format help.

The rest takes a few minutes:

1. Open [leva13007.github.io/cv-pdf-generator-2](https://leva13007.github.io/cv-pdf-generator-2/).
2. Drag your `.md` onto the page, or rewrite the example for yourself.
3. In the Style panel, adjust fonts and spacing until the CV fits the number of pages you want. The counter tells you when it does.
4. Click Print / Save as PDF. In the dialog, choose Save as PDF, leave margins at Default or None, and turn off Headers and footers. Chromium-based browsers match the preview most closely.
5. Click Download .md and keep the source. For the next vacancy, just open it again and edit.

## Under the hood and what's next

The v2 stack is minimal: Vite + TypeScript with no framework, CodeMirror 6, markdown-it with `html: false`, linkify and typographer. Vitest unit tests cover rendering, storage and pagination. Playwright tests the UI.

The most interesting part for me is pagination. A browser has no pages, just one long column. So the preview takes the content height and divides it by the height of the A4 printable area: 297 mm minus the margins, converted to CSS pixels at 96 dpi. There's a 0.5 px tolerance so sub-pixel rounding doesn't create a phantom second page.

To keep the preview honest, an e2e test prints a real PDF in Chrome and checks its page count against what the counter shows.

Deployment runs on GitHub Actions. Every push to `main` runs the typecheck, unit and e2e tests, and only then is `dist/` published to GitHub Pages.

What's not there yet: a raw CSS editor (next on the list, as an advanced tab), multiple themes, photos, UI languages other than English, accounts and sync.

Try making your CV with it. If something breaks or a feature is missing, open an issue on [GitHub](https://github.com/leva13007/cv-pdf-generator-2/issues) or write in the Telegram community.

## Resources

- [CV PDF Generator 2 — the site](https://leva13007.github.io/cv-pdf-generator-2/)
- [cv-pdf-generator-2 on GitHub](https://github.com/leva13007/cv-pdf-generator-2)
- [cv-pdf-generator (version 1) on GitHub](https://github.com/leva13007/cv-pdf-generator)
- [YouTube channel @zloyleva](https://www.youtube.com/@zloyleva)
- [LinkedIn page](https://www.linkedin.com/company/it-friday/)
- [Telegram community](https://t.me/+QRJNFfHaLxMwYzcy)
- [Discord server](https://discord.gg/ZpWpDQq2EP)
