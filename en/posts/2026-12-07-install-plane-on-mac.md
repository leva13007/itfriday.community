---
title: "How to install Plane on Mac"
description: "Self-hosted Plane — a free, open-source alternative to Jira and Trello — on a Mac with Docker: setup.sh, plane.env, first workspace and kanban board. The text version of the video."
date: 2026-12-07
tags: [tech]
image: https://i.ytimg.com/vi/NSJ-U7WGG1s/maxresdefault.jpg
---

# How to install Plane on Mac: a free self-hosted alternative to Jira and Trello

_Oleh Levchenko · IT Friday · December 2026_

<div style="position: relative; aspect-ratio: 16 / 9; margin: 16px 0;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/NSJ-U7WGG1s?rel=0"
    title="How to install Plane on Mac — video"
    loading="lazy"
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
  ></iframe>
</div>

**Video:** [youtu.be/NSJ-U7WGG1s](https://youtu.be/NSJ-U7WGG1s)

---

This is the text version of the second "Lego brick" — a series of short tutorials where **one video = one atomic task**. The first brick is [installing Docker on Mac](./2026-11-29-install-docker-on-mac.md). This one builds on it: Plane runs in Docker containers.

**Where you'll end up:** Plane running locally at `http://localhost`, with an admin account, a workspace, a first project and a kanban board with the first task.

**Scope:** a local install for yourself and pet projects. Production setup — domain, HTTPS, external database — isn't covered. Recorded on a MacBook Pro with Apple Silicon and Plane v1.4.2; the steps are the same on Intel Macs.

## Why Plane and not Jira or Trello

I picked Plane for my pet projects. Here's why, in short.

### Open code, your data

Plane Community Edition is open source under AGPL-3.0, with the code on [GitHub](https://github.com/makeplane/plane). You can read it, modify it, fork it and host it yourself.

Self-hosted means your tasks, comments and files live in a database on your machine, not in someone else's cloud service. For a pet project that's just nice. For a team that can't send data outside, it's often the deciding argument.

### Free, with no limit on people

Community Edition is free, with no limit on users, projects or work items, and it isn't a time-limited trial. Compare that with closed services, whose free tiers run out exactly on headcount:

| | Plane Community | Jira Free | Trello Free |
|---|---|---|---|
| Price | $0 | $0 | $0 |
| People limit | none | up to 10 users | up to 10 collaborators per workspace |
| Where data lives | your machine / server | Atlassian cloud | Atlassian cloud |
| Code | open (AGPL-3.0) | closed | closed |
| Self-hosting | yes, Docker or Kubernetes | not for new customers | no |

In Trello, board guests and pending invites also count towards the 10-collaborator limit.

### You can't host Jira yourself anymore

Jira used to have a self-hosted edition. Atlassian stopped selling new Data Center licenses on March 30, 2026, and Data Center reaches end of life on March 28, 2029. So for a new team, Jira now means cloud only. Trello never had a self-hosted version.

### Closer to Jira than to Trello in features

Trello is a board with cards. Plane is a proper tracker: numbered work items (FP-1, FP-2…), cycles (sprints), modules, saved views, pages for docs, an intake queue. But without the Jira heaviness: the UI is simple, and there are no schemes or workflows to configure before you start.

### A sandbox for people who are learning

If you're learning to be a PM, QA, BA or Scrum Master, the hardest part is getting hands-on time with a real tracker. Nobody will give you their work Jira, and free cloud tiers are capped on people and make you sign up.

A local Plane is a tracker that's entirely yours:

- **PM / Scrum** — run a backlog, prioritise, plan cycles (sprints), split work into modules;
- **QA** — file bug reports with repro steps, move them through states, triage incoming requests (Intake);
- **BA** — write requirements and acceptance criteria in Pages and link work items to them.

Break things as much as you like: the data is yours, and you can tear it all down and reinstall in minutes. Plane's UI isn't a Jira clone, so you're not drilling clicks in one specific tool — you're practising the concepts themselves: backlog, sprint, states, bug report. They're the same in any tracker.

### A playground for AI automation

For me this is the main reason. Plane has a REST API with personal access tokens and an official open-source MCP server (MIT). Through MCP, an AI client (Claude, Cursor and others) can read and create work items, plan cycles and query projects in plain language. For self-hosted Community Edition, you run the MCP server locally, pointed at your instance with a personal access token.

So on your own laptop you can safely learn and build process automation: from "describe a feature in words → get tickets with acceptance criteria" to wiring it up to code, PRs and CI/CD. No risk of breaking a work Jira, and no API call limits in someone else's cloud. That's exactly where the Lego series is heading.

To be honest: Plane's MCP server is primarily built around the cloud, and on Community Edition some tools may behave differently. That's part of the learning too — and a topic for upcoming videos.

### The honest downsides

- **Self-hosted means it's on you.** Updates, backups, and the fact that Plane is only up while your Docker is running — all yours to handle. A cloud service does that work for you.
- **Community Edition isn't all of Plane.** Feature-wise it matches the free cloud tier. Paid features (for example SSO via SAML/OIDC) are only in the closed-source Commercial Edition.
- **Smaller ecosystem.** There's no marketplace with thousands of plugins like Jira has.

For pet projects and a small team, these don't stop me. For a large company with lots of integrations, the trade-off may look different.

## 1. Prerequisite: Docker

Docker Desktop must be installed and running — the whale in the menu bar, top right. No Docker yet? Here's a [separate article](./2026-11-29-install-docker-on-mac.md) and [video](https://youtu.be/xXowHf1yu5M).

Check in the terminal:

```bash
docker --version
docker compose version
```

Both should print a version.

## 2. Install folder

I install Plane in my home folder — full permissions there, no `sudo` needed:

```bash
cd ~
mkdir plane-selfhost && cd plane-selfhost
```

Why not somewhere else:

- **Desktop and Documents** — iCloud may sync them;
- **Downloads** — I clean it out regularly.

The folder name can be anything; I just want to know what's in it six months from now.

**Changing into the folder matters:** the installer creates its `plane-app` folder wherever you run it from. This is also where I'll come back to start, stop and upgrade Plane.

```
~/plane-selfhost/
├── setup.sh
└── plane-app/          ← created by setup.sh
    ├── docker-compose.yaml
    ├── plane.env
    └── archive/
```

## 3. Download setup.sh — the Community Edition one

On [Plane's Docker Compose docs page](https://developers.plane.so/self-hosting/methods/docker-compose) the first command is for the **Commercial Edition** — the closed-source paid version. The instructions for the open-source **Community Edition** are further down the same page, in a collapsed "Install Community Edition" block. You need to expand it.

Download the official script from Plane's GitHub releases:

```bash
curl -fsSL -o setup.sh https://github.com/makeplane/plane/releases/latest/download/setup.sh
chmod +x setup.sh
ls -l
```

In the `ls -l` output, `setup.sh` should show `-rwxr-xr-x` — it's executable. The script fetches `docker-compose.yaml` and the config file itself; nothing to write by hand.

## 4. Install

```bash
./setup.sh
```

You get a menu:

```
   1) Install
   2) Start
   3) Stop
   4) Restart
   5) Upgrade
   6) View Logs
   7) Backup Data
   8) Exit
```

Enter `1` — Install. The script:

1. finds the latest release;
2. checks images exist for your architecture (on Apple Silicon — `Plane supports arm64`);
3. pulls about ten Docker images — a few minutes.

After `Most recent version of Plane is now available for you to use` the script **exits**. Plane is installed but not running yet.

### What Install created

```bash
ls plane-app
# archive  docker-compose.yaml  plane.env
```

`plane-app` only holds configuration. The database and uploaded files live in **Docker volumes** (`pgdata`, `uploads`, `redisdata`, `rabbitmq_data`), not in this folder. That matters once you get to backups: deleting the folder doesn't delete the data, and vice versa.

## 5. plane.env: port and URL

Open `plane-app/plane.env`. For a local run, two lines at the top matter:

```bash
APP_DOMAIN=localhost
LISTEN_HTTP_PORT=80
WEB_URL=http://${APP_DOMAIN}
```

- `LISTEN_HTTP_PORT` — the port, `80` by default;
- `WEB_URL` — the address, `http://localhost` by default.

I leave the rest alone for a local run — the defaults are fine. On a real server you'd put your domain here.

**If port 80 is taken** (check: `lsof -i :80` — any output means it's in use), set `LISTEN_HTTP_PORT=8080` and open `http://localhost:8080` from then on.

## 6. Start

```bash
./setup.sh
```

This time enter `2` — Start. The script brings up the containers and waits for, in order:

1. `Data Migration completed successfully ✅` — the database migration (about a minute);
2. `API Service started successfully ✅`;
3. `Plane Server started successfully ✅` and the address — `http://localhost`.

Check the containers:

```bash
cd plane-app
docker compose ps
```

These are all of Plane's services: frontend, API, workers, Postgres, Redis (Valkey), the RabbitMQ queue, MinIO file storage and the proxy. Every STATUS should be `Up`.

## 7. First run in the browser: the instance admin

Open `http://localhost`. Plane sees the instance isn't set up yet and sends you to the initial setup (`/god-mode/`).

Fill in the form: first name, last name, email, company name, password. The anonymous usage stats checkbox is up to you.

**The first user you create becomes the admin of the whole instance.** Next you land in the admin panel with global settings (General, Email, Authentication, AI, Images). You don't need it now — switch to Plane itself and sign in with the same email and password.

## 8. Workspace and first project

After a short profile onboarding, Plane asks you to create a **workspace** — the space where all of a team's projects live. Name: `Demo`; the URL fills in by itself: `localhost/demo`.

Then the first project: **Projects → Add project**. Name `FP`, and the ID field fills itself in — `FP` too. That's the prefix in work item numbers: FP-1, FP-2 and so on.

Right after creating it, Plane asks which features to enable for the project:

| Feature | What it is | My choice |
|---|---|---|
| Cycles | sprints | on |
| Modules | splitting work into parts | on |
| Pages | notes and docs | already on |
| Views | saved filters — for when there are lots of items | not yet |
| Intake | requests from people outside the team | don't need it |

You can change all of this later: **Project settings → Features**.

## 9. The board and the first task

By default, work items are shown as a **list**. The view switcher, top right → the second icon, **Board** — that's kanban. With no items yet, the board is empty.

**Create your first work item** → title `First task` → change the state from Backlog to Todo → create.

Now the board appears — Backlog, Todo, In Progress, Done, Cancelled — and the item got the number FP-1. Drag it to In Progress: the board is live, Plane is fully working.

By the way, the board you see at the very start of the video is the plan of that same video, tracked in Plane: done in Done, current in In Progress, next in Todo.

## Managing Plane from here on

Everything goes through the same `setup.sh` in `~/plane-selfhost`:

| Menu item | When |
|---|---|
| 2) Start | start it again after a Mac restart |
| 3) Stop | stop it to free up resources |
| 4) Restart | after changing `plane.env` |
| 5) Upgrade | move to a new release |
| 6) View Logs | something won't start |
| 7) Backup Data | before upgrading, and regularly |

## Cheat sheet: every command

```bash
docker --version
docker compose version

cd ~
mkdir plane-selfhost && cd plane-selfhost
curl -fsSL -o setup.sh https://github.com/makeplane/plane/releases/latest/download/setup.sh
chmod +x setup.sh

./setup.sh        # → 1) Install
./setup.sh        # → 2) Start

cd plane-app
docker compose ps # all containers Up

# browser: http://localhost (or http://localhost:8080 if you changed LISTEN_HTTP_PORT)
```

## If something goes wrong

- **`Cannot connect to the Docker daemon`** — Docker Desktop isn't running. Start it and wait until the whale in the menu bar stops animating.
- **Port 80 is taken** — `lsof -i :80` shows by what. Change `LISTEN_HTTP_PORT` in `plane.env`, run `./setup.sh` → 4) Restart, and open `localhost:<new port>`.
- **No first-run setup screen / it asks you to sign in straight away** — the browser remembers `localhost` cookies from an earlier attempt. Open Plane in a guest window or clear the site data for `localhost`.
- **A container isn't `Up`** — `./setup.sh` → 6) View Logs and see where it fails.
- **`setup.sh` asks something unexpected or the menu differs** — the script changes with releases. Check [Plane's docs](https://developers.plane.so/self-hosting/methods/docker-compose).

Hit a different error? Leave a comment under the video or ask in our [Telegram](https://t.me/+QRJNFfHaLxMwYzcy): your Mac model, macOS version and the exact error text.

## What's next

What's left in Todo on the board from the video are the next bricks. Each is its own short video; watch them in any order:

- invite your team;
- plan the first cycle (sprint);
- set up backups.

The long-term goal of the series is IT process automation built on Plane and AI agents: from a prompt to tickets, acceptance criteria and further down the chain. Links will appear here as the next parts come out.

## Resources

- [Video on YouTube](https://youtu.be/NSJ-U7WGG1s)
- [Previous brick: how to install Docker on Mac](./2026-11-29-install-docker-on-mac.md)
- [Plane: Docker Compose — official docs](https://developers.plane.so/self-hosting/methods/docker-compose)
- [Plane: editions (Community, Commercial, Airgapped)](https://developers.plane.so/self-hosting/editions-and-versions)
- [Plane on GitHub](https://github.com/makeplane/plane)
- [Plane MCP server — docs](https://developers.plane.so/dev-tools/mcp-server) · [Plane API](https://developers.plane.so/api-reference/introduction)
- [Jira pricing](https://www.atlassian.com/software/jira/pricing) · [Trello free workspace collaborator limit](https://support.atlassian.com/trello/docs/workspace-user-limit/)
- [YouTube channel @zloyleva](https://www.youtube.com/@zloyleva)
- [LinkedIn page](https://www.linkedin.com/company/it-friday/)
- [Telegram community](https://t.me/+QRJNFfHaLxMwYzcy)
- [Discord server](https://discord.gg/ZpWpDQq2EP)
