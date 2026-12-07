---
title: "Як встановити Docker на Mac"
description: "Покрокове встановлення Docker Desktop на macOS (Apple Silicon та Intel): перевірка в терміналі, перший контейнер, localhost:8080 і прибирання. Текстова версія відео."
date: 2026-11-29
tags: [tech]
image: https://i.ytimg.com/vi/xXowHf1yu5M/maxresdefault.jpg
---

# Як встановити Docker на Mac: Docker Desktop, перший контейнер і прибирання

_Олег Левченко · IT Friday · Листопад 2026_

<div style="position: relative; aspect-ratio: 16 / 9; margin: 16px 0;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/xXowHf1yu5M?rel=0"
    title="Як встановити Docker на Mac — відео"
    loading="lazy"
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
  ></iframe>
</div>

**Відео (англ., 6:39):** [youtu.be/xXowHf1yu5M](https://youtu.be/xXowHf1yu5M)

---

Це текстова версія відео — перший «кубик Лего» в серії коротких туторіалів. Принцип серії простий: **одне відео = одна атомарна задача**. Встановити Docker — окремий кубик. Підняти щось у Docker — наступний кубик, який посилається на цей як на передумову. Так із маленьких самодостатніх частин складаються більші сценарії.

Відео англійською, стаття — українською. Тут те саме, що й у відео, але так, щоб можна було скопіювати команди й повернутися до потрібного кроку, не перемотуючи.

**Що буде в кінці:** Docker Desktop встановлено, команда `docker` працює в терміналі, а тестовий контейнер віддає сторінку на `localhost:8080`.

## 1. Яка у вас версія Mac

Інсталятор Docker Desktop відрізняється залежно від процесора:

- **Apple Silicon** — M1, M2, M3, M4, M5;
- **Intel** — старші MacBook / iMac.

Перевірити: меню  → **About This Mac** → рядок **Chip**. У мене там `Apple M5 Pro`, тож мені потрібна версія для Apple Silicon.

Вимоги з документації Docker: підтримується поточна версія macOS і дві попередні, мінімум 4 ГБ RAM.

## 2. Завантаження

На сайті Docker Desktop є кнопка завантаження з вибором ОС, але я завантажую зі сторінки документації — [Install Docker Desktop on Mac](https://docs.docker.com/desktop/setup/install/mac-install/). Там поруч і кнопки для Apple Silicon та Intel, і вимоги, і пояснення кожного кроку.

Завантажується файл `Docker.dmg`. Стандартна папка Downloads цілком підходить.

## 3. Встановлення

1. Дабл-клік на `Docker.dmg` — відкриється вікно з іконкою Docker і папкою Applications.
2. Перетягніть Docker у Applications, як будь-який інший застосунок на macOS, і дочекайтеся кінця копіювання.
3. `Cmd + Space` → `Docker` → Enter.

Далі macOS і Docker поставлять кілька питань:

| Діалог | Що робити |
|---|---|
| «Are you sure you want to open this app downloaded from the Internet?» | **Open** |
| «Allow Docker to find devices on local networks?» | **Allow** |
| Docker Subscription Service Agreement | **Accept** — без цього Docker Desktop не запуститься |
| Finish setting up Docker Desktop | **Use recommended settings** → **Finish** |
| Запит пароля від системи | Ввести пароль (див. примітку нижче) |
| Welcome to Docker (опитування про цілі використання) | **Skip** |

> **Примітка про пароль.** У відео Docker просить пароль, щоб виконати кілька встановлювальних скриптів. За документацією, у новіших версіях Docker Desktop пароль на цьому кроці не потрібен: CLI-інструменти ставляться в `$HOME/.docker/bin` і додаються в `PATH`. Тож якщо у вас цього кроку не було — це нормально.

### Альтернативи: CLI і Homebrew

Я ставив саме так, як описано вище, за інструкцією з офіційного сайту. У документації є ще варіант через CLI (`hdiutil` і скрипт `install` всередині `.dmg`), але мороки з ним більше. Ще Docker Desktop можна поставити через Homebrew (`brew install --cask docker-desktop`), але навіщо, якщо офіційний інсталятор і так простий.

## 4. Перевірка в терміналі

Відкрийте термінал і перевірте, що команда `docker` доступна:

```bash
docker --version
```

Має вивести версію Docker. Далі — Compose:

```bash
docker compose version
```

Docker Compose вже вбудований у Docker Desktop, тож окремо його ставити не треба. Зверніть увагу: команда саме `docker compose` (через пробіл), а не стара `docker-compose`.

## 5. Перший контейнер: hello-world

```bash
docker run hello-world
```

При першому запуску macOS може спитати «Terminal would like to access data from other apps» — дозвольте.

Що відбувається під капотом:

1. Docker шукає image `hello-world` локально — його немає.
2. Завантажує image з Docker Hub.
3. Створює з нього контейнер і запускає.
4. Контейнер друкує текст привітання і **завершується**.

Статус `Exited` після цього — не помилка. Єдина задача цього контейнера — надрукувати повідомлення.

У Docker Desktop це видно на двох вкладках:

- **Containers** — контейнер на базі `hello-world`, неактивний;
- **Images** — image `hello-world`, який щойно завантажився.

Різниця, яку варто запам'ятати одразу: **image** — це шаблон, **контейнер** — запущений (або зупинений) екземпляр цього шаблону. З одного image можна створити скільки завгодно контейнерів.

## 6. Контейнер, який продовжує працювати

Тепер — контейнер, який не завершується, а віддає вебсторінку:

```bash
docker run -d --name docker-test -p 8080:80 docker/welcome-to-docker
```

Розбір прапорців:

| Прапорець | Що означає |
|---|---|
| `-d` | detached — контейнер працює у фоні, термінал вільний |
| `--name docker-test` | власне ім'я замість згенерованого, щоб далі звертатися до нього по імені |
| `-p 8080:80` | порт `8080` на Mac → порт `80` всередині контейнера |
| `docker/welcome-to-docker` | image, з якого створюється контейнер |

У Docker Desktop на вкладці **Containers** з'явиться `docker-test` зі статусом **Running**. Відкрийте в браузері `http://localhost:8080` — побачите сторінку привітання Docker.

Ось і весь «вау-момент» відео: вебсервер працює в ізольованому контейнері, а ви відкриваєте його як звичайний сайт.

## 7. Керування контейнерами

Список **запущених** контейнерів:

```bash
docker ps
```

Покаже `docker-test`. Зупинити його:

```bash
docker stop docker-test
```

Тепер `docker ps` порожній, а в Docker Desktop `docker-test` позначений як зупинений. Але контейнер нікуди не зник — щоб побачити **всі** контейнери, включно із зупиненими:

```bash
docker ps -a
```

Тут будуть і `docker-test`, і `hello-world` — рівно те саме, що на вкладці Containers.

Видалити контейнер:

```bash
docker rm docker-test
```

Після цього `docker-test` зникає і з `docker ps -a`, і з Docker Desktop. Лишається тільки `hello-world`.

## 8. Керування images

Видалення контейнера не видаляє image, з якого його створили:

```bash
docker images
```

Тут два images: `hello-world` і `docker/welcome-to-docker`. Те саме на вкладці **Images** у Docker Desktop.

Видалити image:

```bash
docker rmi docker/welcome-to-docker
```

Лишається тільки `hello-world` — і в терміналі, і в Docker Desktop.

> Порядок важливий: image не видалиться, поки з нього існує контейнер (навіть зупинений). Спочатку `docker rm`, потім `docker rmi`.

## Шпаргалка: всі команди з відео

```bash
docker --version                 # версія Docker
docker compose version           # версія Compose (вбудований)
docker run hello-world           # перший тестовий контейнер

docker run -d --name docker-test -p 8080:80 docker/welcome-to-docker
                                 # контейнер у фоні → http://localhost:8080

docker ps                        # запущені контейнери
docker ps -a                     # усі контейнери, включно із зупиненими
docker stop docker-test          # зупинити контейнер
docker rm docker-test            # видалити контейнер

docker images                    # список images
docker rmi docker/welcome-to-docker  # видалити image
```

## Якщо щось пішло не так

- **`Cannot connect to the Docker daemon`** — Docker Desktop не запущений. Відкрийте його і дочекайтеся, поки він повністю стартує.
- **`command not found: docker`** — закрийте й знову відкрийте термінал, щоб підхопився оновлений `PATH`. Якщо не допомогло — перевірте **Settings → Advanced** у Docker Desktop.
- **Порт 8080 зайнятий** — щось уже слухає цей порт. Візьміть інший: `-p 8081:80` і відкрийте `localhost:8081`.
- **Помилка про ім'я `docker-test`, яке вже використовується** — контейнер з таким ім'ям уже існує (можливо, зупинений). `docker rm docker-test` і запустіть знову.

Якщо помилка інша — напишіть у коментарях під відео або в нашому [Telegram](https://t.me/+QRJNFfHaLxMwYzcy): модель Mac, версію macOS і текст помилки.

## Що далі: серія «Лего»

Цей кубик — передумова для наступних. Довгострокова ціль серії — автоматизація ІТ-процесів на базі [Plane](https://plane.so) (безкоштовна альтернатива Jira) та AI-агентів: від промпту до тікетів, acceptance criteria і далі по ланцюжку. Кожен крок — окреме коротке відео і окрема стаття, які посилаються одне на одне.

**Наступний кубик:** [як встановити Plane на Mac](./2026-12-07-install-plane-on-mac.md) — безкоштовна self-hosted альтернатива Jira і Trello, яка працює якраз у Docker.

## Ресурси

- [Відео на YouTube](https://youtu.be/xXowHf1yu5M)
- [Docker Desktop on Mac — офіційна документація](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Homebrew cask docker-desktop](https://formulae.brew.sh/cask/docker-desktop)
- [YouTube-канал @zloyleva](https://www.youtube.com/@zloyleva)
- [LinkedIn-сторінка](https://www.linkedin.com/company/it-friday/)
- [Telegram-ком'юніті](https://t.me/+QRJNFfHaLxMwYzcy)
- [Discord-сервер](https://discord.gg/ZpWpDQq2EP)
