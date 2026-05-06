# Brief для нової сесії: Realtor Telegram Outreach MVP

> Цей документ — самодостатній брифінг для іншої сесії Claude Code. Він містить весь
> контекст рішень, прийнятих у попередній сесії, архітектуру, обмеження та очікуваний
> результат. Виконавцю достатньо прочитати цей файл, щоб приступити до роботи.

---

## Задача

Побудувати скелет Python-сервісу для напівавтоматичної розсилки запрошень у
Telegram-канал ріелторської агенції. Контакти беруться з існуючої бази клієнтів
агенції (CRM/таблиця). Розсилка йде через MTProto userbot з акаунтів самих
ріелторів, **не** через Bot API.

**Бізнес-логіка:** клієнт колись звертався в агенцію → ріелторський воркер пише
йому з агентського Telegram-акаунту → клієнт отримує deep-link на `@AgencyBot` →
робить `/start` → бот веде onboarding-квіз (район/бюджет/тип) → пропонує
підписатись на канал з оголошеннями.

## Контекст (попередні рішення)

**Чому не Bot API:** бот не може писати першим тому, хто не зробив `/start`.
Тому головний канал доставки запрошення — MTProto.

**Чому MTProto з акаунту ріелтора:** клієнти вже мають ріелтора в контактах
телефону → це продовження ділових відносин, а не cold-spam → мінімальний ризик
`PEER_FLOOD` за умови rate-limiting. Розсилка холодним номерам не передбачається
і свідомо не реалізується.

**Чому ще й aiogram-бот:** deep-link `t.me/AgencyBot?start=tg_{contact_id}` дає
трекінг конверсії і легальний канал для повторних повідомлень (бо клієнт сам
зробив `/start`).

**Чому Postgres:** треба черга, дедуп, статуси, історія, мульти-сесії —
Sheets/SQLite недостатньо для масштабування і паралельної роботи кількох
воркерів.

## Обмеження репозиторію

Сесія прив'язана до `tadeskione/potfolio` на гілці
`claude/telegram-subscribers-api-bgnT3`. Створити окреме приватне репо з
GitHub MCP неможливо — `gh` CLI також відсутній. План:

1. Розробляти в підпапці `apps/telegram-outreach/` поточного репо.
2. Жорсткий `.gitignore` для `.env`, `*.session`, `*.session-journal`,
   `sessions/`, БД-дампів, реальних CSV з контактами.
3. Після приймання користувач сам перенесе папку в приватне репо
   (інструкція в кінці).

## Стек

- **Python 3.11+**
- **Telethon** — MTProto userbot
- **aiogram 3.x** — бот для onboarding
- **PostgreSQL 16** — черга/дедуп/статуси
- **asyncpg** + **SQLAlchemy 2.x async** + **alembic** — DAL і міграції
- **APScheduler** — internal cron у воркері
- **typer** — CLI (auth, import, run, dry-run)
- **pydantic-settings** — конфіг
- **structlog** — логування
- **docker-compose** — локальний запуск (postgres + worker + bot)
- **pytest** + **pytest-asyncio** — тести (mock Telethon через інтерфейс)

## Структура

```
apps/telegram-outreach/
├── README.md                    # запуск, безпека, деплой, дисклеймер
├── PLAN.md                      # цей файл
├── .env.example
├── .gitignore                   # !!! sessions/, .env, *.session, data/*.csv
├── pyproject.toml               # uv або poetry
├── docker-compose.yml           # postgres + worker + bot
├── Dockerfile
├── Makefile                     # auth, migrate, run-worker, run-bot, test
├── alembic.ini
├── alembic/
│   ├── env.py
│   └── versions/
│       └── 001_initial.py
├── sql/
│   └── schema.sql               # дзеркало міграцій для довідки
├── src/
│   ├── __init__.py
│   ├── config.py                # Settings (pydantic-settings)
│   ├── db.py                    # engine, session factory
│   ├── models.py                # Contact, OutreachJob, AccountSession, BotUser
│   ├── repositories.py          # async CRUD
│   ├── logging_config.py
│   ├── cli.py                   # typer entry-point
│   ├── userbot/
│   │   ├── __init__.py
│   │   ├── gateway.py           # абстракція UserbotGateway (для тестів)
│   │   ├── auth.py              # створення сесії ріелтора
│   │   ├── importer.py          # contacts.importContacts батчами
│   │   ├── outreach.py          # головний цикл відправки
│   │   ├── rate_limiter.py      # lognormal jitter, working hours, daily cap
│   │   ├── templates.py         # 3-5 варіацій + рендер
│   │   └── safety.py            # PEER_FLOOD circuit breaker
│   ├── bot/
│   │   ├── __init__.py
│   │   ├── main.py              # aiogram dispatcher
│   │   ├── handlers/
│   │   │   ├── __init__.py
│   │   │   ├── start.py         # /start tg_{id} → mark contact converted
│   │   │   ├── quiz.py          # FSM: район → бюджет → тип
│   │   │   └── channel.py       # кнопка підписки на канал
│   │   ├── keyboards.py
│   │   └── states.py
│   └── channels/
│       ├── __init__.py
│       └── email.py             # опційний Resend-канал (заглушка)
├── scripts/
│   ├── seed_contacts.py         # CSV → contacts table
│   └── dry_run.py               # симуляція без реальної відправки
├── data/
│   └── contacts.example.csv     # фейкові тестові дані (реальні — у .gitignore)
└── tests/
    ├── __init__.py
    ├── conftest.py
    ├── test_rate_limiter.py
    ├── test_templates.py
    └── test_safety.py
```

## Схема БД

```sql
CREATE TABLE account_sessions (
    id SERIAL PRIMARY KEY,
    phone TEXT UNIQUE NOT NULL,
    agent_name TEXT NOT NULL,
    session_path TEXT NOT NULL,
    daily_cap INT DEFAULT 40,
    paused_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE contacts (
    id SERIAL PRIMARY KEY,
    external_id TEXT,                    -- id з CRM
    phone TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    consent_source TEXT,                 -- "contract_2024", "lead_form_olx"
    consent_at TIMESTAMPTZ,
    notes JSONB DEFAULT '{}'::jsonb,
    UNIQUE(phone)
);

CREATE TYPE outreach_status AS ENUM (
    'pending','imported','sent','no_telegram',
    'unreachable','replied','converted','failed','skipped'
);

CREATE TABLE outreach_jobs (
    id BIGSERIAL PRIMARY KEY,
    contact_id INT REFERENCES contacts(id),
    account_id INT REFERENCES account_sessions(id),
    status outreach_status DEFAULT 'pending',
    template_key TEXT,
    imported_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    replied_at TIMESTAMPTZ,
    converted_at TIMESTAMPTZ,
    error TEXT,
    UNIQUE(contact_id, account_id)
);

CREATE TABLE bot_users (
    tg_user_id BIGINT PRIMARY KEY,
    contact_id INT REFERENCES contacts(id),
    source TEXT,                         -- "tg_123", "email_456"
    started_at TIMESTAMPTZ DEFAULT now(),
    quiz JSONB DEFAULT '{}'::jsonb,
    channel_subscribed BOOLEAN DEFAULT false
);

CREATE INDEX idx_jobs_account_status ON outreach_jobs(account_id, status);
CREATE INDEX idx_jobs_imported ON outreach_jobs(imported_at)
    WHERE status = 'imported';
```

## Критичні правила безпеки в коді

1. **Двоетапний імпорт → відправка.** `contacts.importContacts` ставить
   `status='imported'`, `imported_at=now()`. Відправка дозволена тільки якщо
   `imported_at < now() - interval '24 hours'` АБО клієнт уже був у контактах
   ріелтора раніше (визначається наявністю взаємного контакту через
   `users.getFullUser`).

2. **Робочі години.** Відправка тільки 10:00–19:00 за `Europe/Kyiv`. Поза
   годинами воркер `await asyncio.sleep(600)`.

3. **Денний ліміт на акаунт.** `account_sessions.daily_cap` (default 40).
   Лічити по `sent_at::date = current_date AT TIME ZONE 'Europe/Kyiv'`.

4. **Затримки lognormal, не рівномірні:**
   ```python
   delay = random.lognormvariate(mu=4.2, sigma=0.5)
   delay = max(45, min(360, delay))   # 45с..6хв, медіана ~67с
   ```

5. **PEER_FLOOD circuit breaker.** При `PeerFloodError` ставимо
   `account_sessions.paused_until = now() + 24h` і виходимо з циклу для цього
   акаунту. Решта акаунтів продовжують роботу. При `FloodWaitError(seconds)`
   спимо `seconds + 5` і ретраїмо.

6. **Шаблонна варіативність.** 3–5 текстів у `templates.py`, обираємо випадково
   + варіюємо емодзі/розділові. Один і той самий клієнт ніколи не отримує
   однакового тексту з різних акаунтів (ключ ідемпотентності — `template_key`
   у `outreach_jobs`).

7. **Двофазне повідомлення.** Спершу коротке "Привіт, {name}, це {agent}",
   через 30–60 с — повідомлення з посиланням. Знижує шанс детекту як spam.

8. **Reply detection.** Підписуємось на `events.NewMessage(incoming=True)` —
   якщо клієнт відповів, ставимо `status='replied'` і виключаємо з усіх
   майбутніх кампаній. Шлемо нотифікацію агенту в Saved Messages.

9. **`.gitignore` обов'язково:**
   ```
   .env
   .env.local
   sessions/
   *.session
   *.session-journal
   *.db
   data/*.csv
   !data/contacts.example.csv
   __pycache__/
   .venv/
   .pytest_cache/
   ```

10. **Прогрів.** У README попередити, що перед першою кампанією акаунт
    ріелтора має активно використовуватись 1–2 тижні. Без прогріву — бан на
    5–10 повідомленні.

## Команди Makefile

```makefile
.PHONY: install auth migrate seed run-worker run-bot test dry-run lint

install:
	uv sync

auth:                      # створити сесію ріелтора (інтерактивно)
	uv run python -m src.cli auth

migrate:
	uv run alembic upgrade head

seed:                      # імпорт CSV у contacts
	uv run python scripts/seed_contacts.py data/contacts.csv

run-worker:
	uv run python -m src.cli worker

run-bot:
	uv run python -m src.cli bot

dry-run:                   # без реальної відправки
	uv run python scripts/dry_run.py

test:
	uv run pytest -v

lint:
	uv run ruff check src tests
	uv run ruff format --check src tests
```

## .env.example

```
# Telegram MTProto (отримати на my.telegram.org)
TG_API_ID=
TG_API_HASH=

# Bot API (через @BotFather)
BOT_TOKEN=
BOT_USERNAME=AgencyBot
CHANNEL_USERNAME=agency_kyiv
CHANNEL_INVITE_LINK=https://t.me/agency_kyiv

# DB
DATABASE_URL=postgresql+asyncpg://outreach:outreach@localhost:5432/outreach

# Outreach config
TZ=Europe/Kyiv
WORK_HOURS_FROM=10
WORK_HOURS_TO=19
DEFAULT_DAILY_CAP=40
DELAY_MIN_SEC=45
DELAY_MAX_SEC=360
IMPORT_COOLDOWN_HOURS=24

# Logging
LOG_LEVEL=INFO

# Optional email channel
RESEND_API_KEY=
EMAIL_FROM=noreply@agency.com.ua
```

## Найважливіше для виконавця

1. **Це скелет, не production.** Робочі функції стабовані, але архітектура має
   витримати реальне навантаження і легко добудовуватись.
2. **Telethon-код пишемо так, щоб його легко мокати в тестах.** Винести
   `TelegramClient` за інтерфейс `UserbotGateway` з методами `import_contact`,
   `send_message`, `subscribe_replies`. Це дозволить `dry_run.py` працювати без
   живого Telegram, а юніт-тестам — без мережі.
3. **Жодних реальних номерів/сесій у репо.** `data/contacts.csv` у
   `.gitignore`, у репо лише `data/contacts.example.csv` з фейковими даними.
4. **README має містити явний disclaimer** про юридичні аспекти (ЗУ "Про
   захист персональних даних", потреба consent на маркетингову комунікацію),
   про ToS Telegram, і про те, що масова розсилка незнайомцям призведе до бану
   акаунту незалежно від rate-limiting.
5. **Не реалізовувати логіку обходу анти-флуду** (proxy-rotation для одного
   акаунту, fingerprint spoofing, обхід `PEER_FLOOD` через зміну API_ID).
   Це переводить проєкт з "ділова комунікація" в "spam tooling" і несе
   реальний юридичний ризик.

## Очікуваний результат

- Робочий `docker-compose up` піднімає Postgres + worker + bot.
- `make migrate && make seed` створює таблиці і завантажує тестові контакти
  (з `data/contacts.example.csv`).
- `make auth` дає сесію ріелтора (потребує живий телефон + код).
- `make dry-run` показує, що було б розіслано (без реальних викликів MTProto).
- `make run-worker` стартує реальну розсилку (з усіма rate-limit правилами).
- `make run-bot` піднімає aiogram-бота, який ловить `/start tg_{id}` і веде
  квіз.
- `make test` — зелено, всі юніт-тести `rate_limiter`, `templates`, `safety`
  проходять.
- `make lint` — зелено.

## Перенесення в приватне репо (для користувача, після приймання)

Варіант 1 — з повною історією комітів цієї підпапки:

```bash
cd /tmp
git clone --no-local /home/user/Potfolio outreach-extract
cd outreach-extract
git checkout claude/telegram-subscribers-api-bgnT3
pip install git-filter-repo
git filter-repo --path apps/telegram-outreach/ \
                --path-rename apps/telegram-outreach/:
git remote add private git@github.com:USERNAME/realtor-telegram-outreach.git
git push private main
```

Варіант 2 — простіше, без історії:

```bash
# створити приватне репо вручну на github.com
cd /tmp
cp -r /home/user/Potfolio/apps/telegram-outreach realtor-telegram-outreach
cd realtor-telegram-outreach
git init
git add .
git commit -m "Initial commit: telegram outreach skeleton"
git branch -M main
git remote add origin git@github.com:USERNAME/realtor-telegram-outreach.git
git push -u origin main
```

## Старт виконавцю

1. Прочитати цей brief повністю.
2. Через `TodoWrite` розбити на мілстоуни:
   1. структура папок + `pyproject.toml` + `.gitignore` + README-каркас
   2. конфіг + БД + міграції + моделі + репозиторії
   3. `userbot/` модулі (gateway, auth, importer, rate_limiter, templates,
      safety, outreach)
   4. aiogram-бот (start, quiz, channel)
   5. CLI + Makefile + docker-compose + Dockerfile
   6. тести (rate_limiter, templates, safety) + dry-run скрипт
   7. фінальний коміт + пуш у `claude/telegram-subscribers-api-bgnT3`
3. Перед фінальним пушем переконатися, що `.gitignore` працює і що в
   `git status`/`git diff` немає реальних номерів, сесій, токенів.
