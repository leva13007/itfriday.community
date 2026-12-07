---
title: "Як встановити Plane на Mac"
description: "Self-hosted Plane — безкоштовна open-source альтернатива Jira і Trello — на Mac через Docker: setup.sh, plane.env, перший workspace і kanban-дошка. Текстова версія відео."
date: 2026-12-07
tags: [tech]
image: https://i.ytimg.com/vi/NSJ-U7WGG1s/maxresdefault.jpg
---

# Як встановити Plane на Mac: безкоштовна self-hosted альтернатива Jira і Trello

_Олег Левченко · IT Friday · Грудень 2026_

<div style="position: relative; aspect-ratio: 16 / 9; margin: 16px 0;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/NSJ-U7WGG1s?rel=0"
    title="Як встановити Plane на Mac — відео"
    loading="lazy"
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
  ></iframe>
</div>

**Відео (англ.):** [youtu.be/NSJ-U7WGG1s](https://youtu.be/NSJ-U7WGG1s)

---

Це текстова версія другого «кубика Лего» — серії коротких туторіалів, де **одне відео = одна атомарна задача**. Перший кубик — [встановлення Docker на Mac](./2026-11-29-install-docker-on-mac.md). Цей стоїть на ньому: Plane працює в Docker-контейнерах.

**Що буде в кінці:** Plane працює локально на `http://localhost`, є адмін-акаунт, workspace, перший проєкт і kanban-дошка з першою задачею.

**Межі:** це локальне встановлення для себе і пет-проєктів. Продакшен — домен, HTTPS, зовнішня база — тут не розглядається. Записано на MacBook Pro з Apple Silicon і Plane v1.4.2; на Intel-маках кроки ті самі.

## Чому Plane, а не Jira чи Trello

Для своїх пет-проєктів я обрав Plane. Коротко — чому.

### Відкритий код і ваші дані

Community Edition Plane — open-source під ліцензією AGPL-3.0, код лежить на [GitHub](https://github.com/makeplane/plane). Його можна читати, змінювати, форкати і хостити самому.

Self-hosted означає, що задачі, коментарі й файли лежать у базі на вашій машині, а не в чужому хмарному сервісі. Для пет-проєкту це просто приємно. Для команди, якій не можна виносити дані назовні, — часто вирішальний аргумент.

### Безкоштовно і без лімітів на людей

Community Edition безкоштовна, без ліміту на кількість користувачів, проєктів і задач, і це не пробна версія з таймером. Для порівняння, у закритих сервісів безкоштовні тарифи впираються саме в людей:

| | Plane Community | Jira Free | Trello Free |
|---|---|---|---|
| Ціна | $0 | $0 | $0 |
| Ліміт людей | немає | до 10 користувачів | до 10 учасників на workspace |
| Де дані | на вашій машині / сервері | хмара Atlassian | хмара Atlassian |
| Код | відкритий (AGPL-3.0) | закритий | закритий |
| Свій хостинг | так, Docker або Kubernetes | новим клієнтам — ні | ні |

У Trello в ліміт 10 учасників рахуються і гості дошок, і ще не прийняті запрошення.

### Jira більше не можна поставити собі

Колись у Jira була self-hosted версія. Atlassian припинив продаж нових ліцензій Data Center 30 березня 2026 року, а 28 березня 2029 року Data Center перестане підтримуватися взагалі. Тобто для нової команди Jira — це тепер тільки хмара. У Trello self-hosted версії не було ніколи.

### За можливостями — ближче до Jira, ніж до Trello

Trello — це дошка з картками. Plane — повноцінний трекер: задачі з номерами (FP-1, FP-2…), цикли (спринти), модулі, збережені фільтри, сторінки-документи, вхідні заявки. Але без Jira-шної важкості: інтерфейс простий, налаштовувати схеми й воркфлоу перед стартом не треба.

### Пісочниця для тих, хто вчиться

Якщо ви вчитеся на PM, QA, BA чи Scrum-майстра, найважче — потренуватися на справжньому трекері. Робочу Jira вам ніхто не дасть, а безкоштовні хмарні тарифи обмежені людьми і змушують реєструватися.

Локальний Plane — це трекер, який повністю ваш:

- **PM / Scrum** — вести беклог, пріоритизувати, планувати цикли (спринти), ділити роботу на модулі;
- **QA** — заводити баг-репорти з кроками відтворення, вести їх по статусах, розбирати вхідні заявки (Intake);
- **BA** — писати вимоги й acceptance criteria в Pages і прив'язувати до них задачі.

Ламати можна скільки завгодно: дані лежать у вас, а все можна знести й поставити заново за кілька хвилин. Інтерфейс Plane не копіює Jira, тож це тренування не кліків у конкретній програмі, а самих понять: беклог, спринт, статуси, баг-репорт. Вони однакові в будь-якому трекері.

### Майданчик для автоматизації з AI

Для мене це головна причина. У Plane є REST API з персональними токенами доступу і офіційний MCP-сервер з відкритим кодом (MIT). Через MCP AI-клієнт (Claude, Cursor та інші) може читати й створювати задачі, планувати цикли і шукати по проєктах звичайною мовою. Для self-hosted Community Edition MCP-сервер запускається локально, з адресою вашого інстансу і персональним токеном.

Тобто на своєму ноутбуці можна безпечно вчитися і будувати автоматизацію процесів: від «опиши фічу словами → отримай тікети з acceptance criteria» до зв'язки з кодом, PR і CI/CD. Без ризику зламати робочу Jira і без ліміту на виклики API в чужій хмарі. Саме в цей бік і рухається серія «Лего».

Чесно: MCP-сервер Plane в першу чергу розрахований на хмару, і на Community Edition частина інструментів може працювати інакше. Це теж частина навчання — і тема для наступних відео.

### Чесно про мінуси

- **Self-hosted — це ваша відповідальність.** Оновлення, бекапи і те, що Plane живе, поки працює ваш Docker, — на вас. Хмара цю роботу робить за вас.
- **Community Edition — це не весь Plane.** За функціями вона відповідає безкоштовному хмарному тарифу. Платні функції (наприклад, SSO через SAML/OIDC) є тільки в закритій Commercial Edition.
- **Екосистема менша.** Маркетплейсу на тисячі плагінів, як у Jira, немає.

Для пет-проєктів і невеликої команди ці мінуси мене не зупиняють. Для великої компанії з купою інтеграцій розклад може бути іншим.

## 1. Передумова: Docker

Docker Desktop має бути встановлений і запущений — кит у менюбарі вгорі праворуч. Якщо Docker ще немає — ось [окрема стаття](./2026-11-29-install-docker-on-mac.md) і [відео](https://youtu.be/xXowHf1yu5M).

Перевірка в терміналі:

```bash
docker --version
docker compose version
```

Обидві команди мають вивести версії.

## 2. Тека для встановлення

Ставлю Plane в домашню теку — там повні права, `sudo` не знадобиться:

```bash
cd ~
mkdir plane-selfhost && cd plane-selfhost
```

Чому не деінде:

- **Desktop і Documents** — їх може синхронізувати iCloud;
- **Downloads** — її я періодично чищу.

Назва теки — будь-яка, мені просто важливо, щоб через пів року з неї було зрозуміло, що тут.

**Переходити в теку важливо:** скрипт встановлення створює свою теку `plane-app` там, звідки його запустили. Сюди ж я повертатимусь, щоб запускати, зупиняти й оновлювати Plane.

```
~/plane-selfhost/
├── setup.sh
└── plane-app/          ← створить setup.sh
    ├── docker-compose.yaml
    ├── plane.env
    └── archive/
```

## 3. Завантаження setup.sh — саме Community Edition

На сторінці [документації Plane про Docker Compose](https://developers.plane.so/self-hosting/methods/docker-compose) перша команда — для **Commercial Edition**: це комерційна закрита версія. Інструкція для open-source **Community Edition** — нижче на тій самій сторінці, в згорнутому блоці «Install Community Edition». Його треба розкрити.

Завантажую офіційний скрипт з GitHub-релізів Plane:

```bash
curl -fsSL -o setup.sh https://github.com/makeplane/plane/releases/latest/download/setup.sh
chmod +x setup.sh
ls -l
```

У виводі `ls -l` біля `setup.sh` має бути `-rwxr-xr-x` — права на виконання є. Скрипт сам підтягне `docker-compose.yaml` і файл конфігурації, вручну нічого писати не треба.

## 4. Install

```bash
./setup.sh
```

З'являється меню:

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

Вводжу `1` — Install. Скрипт:

1. знаходить останній реліз;
2. перевіряє, що є образи під вашу архітектуру (на Apple Silicon — `Plane supports arm64`);
3. завантажує близько десятка Docker-образів — це кілька хвилин.

Після `Most recent version of Plane is now available for you to use` скрипт **завершується**. Plane встановлено, але ще не запущено.

### Що створив Install

```bash
ls plane-app
# archive  docker-compose.yaml  plane.env
```

У `plane-app` — тільки конфігурація. Сама база і завантажені файли живуть у **Docker volumes** (`pgdata`, `uploads`, `redisdata`, `rabbitmq_data`), а не в цій теці. Це важливо, коли дійдете до бекапів: видалення теки не видаляє даних, і навпаки.

## 5. plane.env: порт і адреса

Відкриваю `plane-app/plane.env`. Для локального запуску важливі два рядки на початку:

```bash
APP_DOMAIN=localhost
LISTEN_HTTP_PORT=80
WEB_URL=http://${APP_DOMAIN}
```

- `LISTEN_HTTP_PORT` — порт, за замовчуванням `80`;
- `WEB_URL` — адреса, за замовчуванням `http://localhost`.

Решту для локального запуску не чіпаю — дефолти підходять. На реальному сервері тут треба було б вписати свій домен.

**Якщо порт 80 зайнятий** (перевірити: `lsof -i :80` — якщо щось вивело, порт зайнятий), поміняйте `LISTEN_HTTP_PORT=8080` і далі відкривайте `http://localhost:8080`.

## 6. Start

```bash
./setup.sh
```

Цього разу вводжу `2` — Start. Скрипт піднімає контейнери і по черзі чекає:

1. `Data Migration completed successfully ✅` — міграція бази (близько хвилини);
2. `API Service started successfully ✅`;
3. `Plane Server started successfully ✅` і адреса — `http://localhost`.

Перевірка контейнерів:

```bash
cd plane-app
docker compose ps
```

Тут усі сервіси Plane: фронтенд, API, воркери, Postgres, Redis (Valkey), черга RabbitMQ, файлове сховище MinIO і проксі. У колонці STATUS усі мають бути `Up`.

## 7. Перший запуск у браузері: адмін інстансу

Відкриваю `http://localhost`. Plane бачить, що інстанс ще не налаштований, і веде на початкове налаштування (`/god-mode/`).

Заповнюю форму: ім'я, прізвище, email, назва компанії, пароль. Галочка про анонімну статистику — на ваш розсуд.

**Перший створений користувач стає адміністратором усього інстансу.** Далі відкривається адмін-панель із глобальними налаштуваннями (General, Email, Authentication, AI, Images). Зараз вона не потрібна — переходжу в сам Plane і входжу тим самим email і паролем.

## 8. Workspace і перший проєкт

Після короткого онбордингу профілю Plane пропонує створити **workspace** — простір, де живуть усі проєкти команди. Назва — `Demo`, адреса підставляється сама: `localhost/demo`.

Далі — перший проєкт: **Projects → Add project**. Назва `FP`, і поле ID заповнюється саме — теж `FP`. Це префікс у номерах задач: FP-1, FP-2 і так далі.

Одразу після створення Plane питає, які функції ввімкнути в проєкті:

| Функція | Що це | Мій вибір |
|---|---|---|
| Cycles | спринти | вмикаю |
| Modules | ділити роботу на частини | вмикаю |
| Pages | нотатки й документи | уже ввімкнено |
| Views | збережені фільтри — коли задач стане багато | поки ні |
| Intake | заявки від людей поза командою | мені не треба |

Усе це можна змінити пізніше: **Project settings → Features**.

## 9. Дошка і перша задача

За замовчуванням задачі показуються **списком**. Перемикач вигляду вгорі праворуч → друга іконка, **Board** — це kanban. Поки задач немає, дошка порожня.

**Create your first work item** → назва `First task` → статус міняю з Backlog на Todo → створюю.

Тепер з'являється дошка — Backlog, Todo, In Progress, Done, Cancelled, — а задача отримала номер FP-1. Перетягую її в In Progress: дошка жива, Plane повністю робочий.

До речі, дошка, яку видно на самому початку відео, — це план цього ж відео, розписаний у Plane: зроблене в Done, поточне в In Progress, наступне в Todo.

## Керування Plane надалі

Усе робиться через той самий `setup.sh` з `~/plane-selfhost`:

| Пункт меню | Коли |
|---|---|
| 2) Start | запустити після перезавантаження Mac |
| 3) Stop | зупинити, щоб звільнити ресурси |
| 4) Restart | після зміни `plane.env` |
| 5) Upgrade | оновити на новий реліз |
| 6) View Logs | щось не стартує |
| 7) Backup Data | перед оновленням і просто регулярно |

## Шпаргалка: всі команди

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
docker compose ps # усі контейнери Up

# браузер: http://localhost (або http://localhost:8080, якщо міняли LISTEN_HTTP_PORT)
```

## Якщо щось пішло не так

- **`Cannot connect to the Docker daemon`** — Docker Desktop не запущений. Запустіть і дочекайтеся, поки кит у менюбарі перестане анімуватися.
- **Порт 80 зайнятий** — `lsof -i :80` покаже, ким. Поміняйте `LISTEN_HTTP_PORT` у `plane.env`, зробіть `./setup.sh` → 4) Restart і відкривайте `localhost:<новий порт>`.
- **Не з'являється екран першого налаштування / одразу просить логін** — браузер пам'ятає cookies `localhost` з попередньої спроби. Відкрийте Plane у гостьовому вікні браузера або видаліть дані сайту `localhost`.
- **Якийсь контейнер не `Up`** — `./setup.sh` → 6) View Logs і подивіться, на чому падає.
- **`setup.sh` питає незрозуміле або меню інше** — скрипт оновлюється з релізами. Звіряйтесь з [документацією Plane](https://developers.plane.so/self-hosting/methods/docker-compose).

Якщо помилка інша — напишіть у коментарях під відео або в нашому [Telegram](https://t.me/+QRJNFfHaLxMwYzcy): модель Mac, версію macOS і точний текст помилки.

## Що далі

Те, що лишилось у Todo на дошці з відео, — наступні кубики. Кожен — окреме коротке відео, дивитися можна в будь-якому порядку:

- запросити команду;
- спланувати перший цикл (спринт);
- налаштувати бекапи.

Довгострокова ціль серії — автоматизація ІТ-процесів на базі Plane та AI-агентів: від промпту до тікетів, acceptance criteria і далі по ланцюжку. Коли вийдуть наступні частини, тут з'являться посилання.

## Ресурси

- [Відео на YouTube](https://youtu.be/NSJ-U7WGG1s)
- [Попередній кубик: як встановити Docker на Mac](./2026-11-29-install-docker-on-mac.md)
- [Plane: Docker Compose — офіційна документація](https://developers.plane.so/self-hosting/methods/docker-compose)
- [Plane: редакції (Community, Commercial, Airgapped)](https://developers.plane.so/self-hosting/editions-and-versions)
- [Plane на GitHub](https://github.com/makeplane/plane)
- [Plane MCP server — документація](https://developers.plane.so/dev-tools/mcp-server) · [Plane API](https://developers.plane.so/api-reference/introduction)
- [Тарифи Jira](https://www.atlassian.com/software/jira/pricing) · [ліміт учасників у безкоштовному Trello](https://support.atlassian.com/trello/docs/workspace-user-limit/)
- [YouTube-канал @zloyleva](https://www.youtube.com/@zloyleva)
- [LinkedIn-сторінка](https://www.linkedin.com/company/it-friday/)
- [Telegram-ком'юніті](https://t.me/+QRJNFfHaLxMwYzcy)
- [Discord-сервер](https://discord.gg/ZpWpDQq2EP)
