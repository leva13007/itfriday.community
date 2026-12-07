---
title: "How to install Docker on Mac"
description: "Step-by-step Docker Desktop install on macOS (Apple Silicon and Intel): terminal checks, first container, localhost:8080 and cleanup. The text version of the video."
date: 2026-11-29
tags: [tech]
image: https://i.ytimg.com/vi/xXowHf1yu5M/maxresdefault.jpg
---

# How to install Docker on Mac: Docker Desktop, your first container, and cleanup

_Oleh Levchenko · IT Friday · November 2026_

<div style="position: relative; aspect-ratio: 16 / 9; margin: 16px 0;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/xXowHf1yu5M?rel=0"
    title="How to install Docker on Mac — video"
    loading="lazy"
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
  ></iframe>
</div>

**Video (6:39):** [youtu.be/xXowHf1yu5M](https://youtu.be/xXowHf1yu5M)

---

This is the text version of the video — the first "Lego brick" in a series of short tutorials. The idea behind the series is simple: **one video = one atomic task**. Installing Docker is one brick. Running something in Docker is the next brick, which links back to this one as a prerequisite. Small self-contained pieces add up to bigger workflows.

Same content as the video, but in a form where you can copy the commands and jump back to any step without scrubbing.

**Where you'll end up:** Docker Desktop installed, the `docker` command working in the terminal, and a test container serving a page on `localhost:8080`.

## 1. Which Mac do you have

The Docker Desktop installer depends on the processor:

- **Apple Silicon** — M1, M2, M3, M4, M5;
- **Intel** — older MacBooks / iMacs.

To check: the  menu → **About This Mac** → the **Chip** line. Mine says `Apple M5 Pro`, so I need the Apple Silicon build.

Requirements from the Docker docs: the current macOS release plus the two before it, at least 4 GB of RAM.

## 2. Download

The Docker Desktop product page has a download button with an OS picker, but I download from the docs page — [Install Docker Desktop on Mac](https://docs.docker.com/desktop/setup/install/mac-install/). It has the Apple Silicon and Intel buttons side by side, plus the requirements and an explanation of every step.

You get a `Docker.dmg` file. The default Downloads folder is fine.

## 3. Install

1. Double-click `Docker.dmg` — a window opens with the Docker icon and the Applications folder.
2. Drag Docker into Applications, like any other macOS app, and wait for the copy to finish.
3. `Cmd + Space` → `Docker` → Enter.

Then macOS and Docker ask a few questions:

| Dialog | What to do |
|---|---|
| “Are you sure you want to open this app downloaded from the Internet?” | **Open** |
| “Allow Docker to find devices on local networks?” | **Allow** |
| Docker Subscription Service Agreement | **Accept** — Docker Desktop won't run without it |
| Finish setting up Docker Desktop | **Use recommended settings** → **Finish** |
| System password prompt | Enter your password (see the note below) |
| Welcome to Docker (survey about what you'll use it for) | **Skip** |

> **About the password.** In the video Docker asks for a password to run a few install scripts. According to the docs, newer Docker Desktop versions don't need a password at this step: the CLI tools go to `$HOME/.docker/bin` and are added to `PATH`. So if you didn't see this step, that's expected.

### Alternatives: CLI and Homebrew

I installed it exactly as described above, following the official docs. The docs also describe a CLI route (`hdiutil` plus the `install` script inside the `.dmg`), but it's more hassle. You can also get Docker Desktop via Homebrew (`brew install --cask docker-desktop`), but there's little point when the official installer is already this simple.

## 4. Check it in the terminal

Open a terminal and make sure the `docker` command is available:

```bash
docker --version
```

You should see the Docker version. Then Compose:

```bash
docker compose version
```

Docker Compose ships with Docker Desktop, so there's nothing extra to install. Note that the command is `docker compose` (with a space), not the old `docker-compose`.

## 5. First container: hello-world

```bash
docker run hello-world
```

On the first run macOS may ask “Terminal would like to access data from other apps” — allow it.

What happens under the hood:

1. Docker looks for the `hello-world` image locally — it isn't there.
2. It pulls the image from Docker Hub.
3. It creates a container from it and starts it.
4. The container prints a greeting and **exits**.

The `Exited` status afterwards is not an error. This container's only job is to print a message.

In Docker Desktop you'll see it on two tabs:

- **Containers** — a container based on `hello-world`, not running;
- **Images** — the `hello-world` image that was just pulled.

A distinction worth learning right away: an **image** is a template, a **container** is a running (or stopped) instance of that template. You can create as many containers from one image as you like.

## 6. A container that keeps running

Now a container that doesn't exit but serves a web page:

```bash
docker run -d --name docker-test -p 8080:80 docker/welcome-to-docker
```

The flags:

| Flag | Meaning |
|---|---|
| `-d` | detached — the container runs in the background, your terminal stays free |
| `--name docker-test` | your own name instead of a generated one, so you can refer to it later |
| `-p 8080:80` | port `8080` on your Mac → port `80` inside the container |
| `docker/welcome-to-docker` | the image the container is created from |

On the **Containers** tab in Docker Desktop you'll see `docker-test` with status **Running**. Open `http://localhost:8080` in your browser and you'll get the Docker welcome page.

That's the "wow moment" of the video: a web server running in an isolated container, and you open it like any regular site.

## 7. Managing containers

List **running** containers:

```bash
docker ps
```

It shows `docker-test`. Stop it:

```bash
docker stop docker-test
```

Now `docker ps` is empty, and Docker Desktop shows `docker-test` as stopped. But the container still exists — to see **all** containers, including stopped ones:

```bash
docker ps -a
```

You'll see both `docker-test` and `hello-world` — exactly what the Containers tab shows.

Remove the container:

```bash
docker rm docker-test
```

`docker-test` disappears from both `docker ps -a` and Docker Desktop. Only `hello-world` is left.

## 8. Managing images

Removing a container doesn't remove the image it was created from:

```bash
docker images
```

Two images: `hello-world` and `docker/welcome-to-docker`. Same on the **Images** tab in Docker Desktop.

Remove an image:

```bash
docker rmi docker/welcome-to-docker
```

Only `hello-world` is left — in the terminal and in Docker Desktop.

> Order matters: an image can't be removed while a container (even a stopped one) still uses it. `docker rm` first, then `docker rmi`.

## Cheat sheet: every command from the video

```bash
docker --version                 # Docker version
docker compose version           # Compose version (built in)
docker run hello-world           # first test container

docker run -d --name docker-test -p 8080:80 docker/welcome-to-docker
                                 # background container → http://localhost:8080

docker ps                        # running containers
docker ps -a                     # all containers, including stopped
docker stop docker-test          # stop a container
docker rm docker-test            # remove a container

docker images                    # list images
docker rmi docker/welcome-to-docker  # remove an image
```

## If something goes wrong

- **`Cannot connect to the Docker daemon`** — Docker Desktop isn't running. Open it and wait until it has fully started.
- **`command not found: docker`** — close and reopen the terminal so it picks up the updated `PATH`. If that doesn't help, check **Settings → Advanced** in Docker Desktop.
- **Port 8080 is already in use** — something else is listening on it. Pick another one: `-p 8081:80` and open `localhost:8081`.
- **Error that the name `docker-test` is already in use** — a container with that name already exists (maybe stopped). Run `docker rm docker-test` and try again.

If you hit a different error, leave a comment under the video or ask in our [Telegram](https://t.me/+QRJNFfHaLxMwYzcy): your Mac model, macOS version and the error text.

## What's next: the Lego series

This brick is a prerequisite for the next ones. The long-term goal of the series is IT process automation built on [Plane](https://plane.so) (a free Jira alternative) and AI agents: from a prompt to tickets, acceptance criteria and further down the chain. Every step is its own short video and its own article, linking to each other.

**Next brick:** [how to install Plane on Mac](./2026-12-07-install-plane-on-mac.md) — a free self-hosted alternative to Jira and Trello that runs on exactly this Docker setup.

## Resources

- [Video on YouTube](https://youtu.be/xXowHf1yu5M)
- [Docker Desktop on Mac — official docs](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Homebrew cask docker-desktop](https://formulae.brew.sh/cask/docker-desktop)
- [YouTube channel @zloyleva](https://www.youtube.com/@zloyleva)
- [LinkedIn page](https://www.linkedin.com/company/it-friday/)
- [Telegram community](https://t.me/+QRJNFfHaLxMwYzcy)
- [Discord server](https://discord.gg/ZpWpDQq2EP)
