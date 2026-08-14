# GenHabit

Личное офлайн-приложение, помогающее бросить курить. Механика: **перед тем как закурить —
нажми кнопку** (отметку). Отметки копятся в истории, а «уровни» со временем ужесточают лимиты.

Пока это одно-пользовательское офлайн-приложение: данные хранятся локально (в браузере —
`localStorage`), без аккаунтов и без обязательного сервера. Слой хранения спрятан за
интерфейсом-репозиторием, чтобы позже добавить IndexedDB / нативную БД на мобилке и фоновую
синхронизацию с бэкендом, не переписывая экраны.

## Стек

- **front** — Vite + React 18 + TypeScript, react-router. Основной код приложения.
- **mobile** — упаковка фронта в Android-APK через **Capacitor** (WebView) + сборка в Docker.
- **back** — Go (net/http) + SQLite (`modernc.org/sqlite`, чистый Go). Пока **запаркован**
  под compose-профилем `backend`, поднимается только для работы с будущей синхронизацией.
- **admin** — TypeScript админка (на будущее).
- **temp** — статичные HTML-макеты/верстка, откуда портируются экраны.

## Быстрый старт (web)

Всё запускается через Docker:

```bash
make up        # фронт на http://localhost:5173  (по умолчанию — только фронт)
make back      # фронт + запаркованный бэкенд (Go/SQLite)
make down      # остановить
make help      # все команды
```

Без Docker (нужен Node 20+):

```bash
cd front && npm install && npm run dev
```

## Сборка Android-APK

### Как это устроено

Приложение — это web (React/Vite). Для Android оно упаковывается в нативную оболочку через
**Capacitor**: собранный фронт кладётся внутрь APK и открывается в системном WebView. Android SDK
локально ставить **не нужно** — вся нативная сборка идёт внутри Docker-образа.

Нужно только: **Docker** и **Node 20+**.

Цепочка (запускается одной командой `make apk-debug`, скрипт [mobile/build-apk.sh](mobile/build-apk.sh)):

1. `npm run build` в `front/` → продакшн-сборка web в `front/dist/`.
2. `npx cap sync android` → копирует `dist/` в `front/android/app/src/main/assets/public`
   и обновляет нативные плагины.
3. Собирается образ-сборщик `genhabit-android-builder` (JDK 17 + Android SDK 34),
   если его ещё нет — см. [mobile/android.Dockerfile](mobile/android.Dockerfile).
4. Внутри контейнера `./gradlew assembleDebug` собирает APK. Кеш Gradle хранится в
   docker-volume `genhabit-gradle-cache`, поэтому повторные сборки быстрые.
5. Готовый APK копируется в `mobile/GenHabit-debug.apk`.

### Запуск

```bash
make apk-debug
# или напрямую:
bash mobile/build-apk.sh
```

Первая сборка дольше (тянется образ с Android SDK + дистрибутив Gradle и зависимости —
несколько минут), последующие — быстрее за счёт кешей.

### Установка на телефон

1. Перекинь `mobile/GenHabit-debug.apk` на телефон (кабель / облако / мессенджер себе).
2. Разреши установку из неизвестных источников.
3. Установи и открой.

Это **debug**-сборка (подписана debug-ключом, только для тестов, не для публикации).
appId — `com.genhabit.app`, настройки — в [front/capacitor.config.json](front/capacitor.config.json).

### После изменений в коде

Просто снова `make apk-debug` — шаги 1–2 пересоберут фронт и синхронизируют его в нативный проект.
Отдельно `front/android/` пересоздавать не нужно (он уже сгенерирован и закоммичен).

## Структура

```
front/    приложение (React/Vite/TS)  ├─ src/components  переиспользуемые UI-примитивы
                                       ├─ src/pages       экраны (Welcome, App, History)
                                       ├─ src/data        модели + слой хранения (events, onboarding)
                                       └─ android/        нативный проект Capacitor (генерируется)
mobile/   Dockerfile сборщика APK + build-apk.sh
back/     Go + SQLite API (запаркован)
temp/     HTML-макеты
.workspace/  заметки, задачи, решения по проекту
```
