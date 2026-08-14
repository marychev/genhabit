# GenHabit — сборка и подпись Android

Приложение — веб (Vite/React) в обёртке **Capacitor**. Android-проект здесь, в
`front/android/`. Сборка идёт **в Docker** (образ `genhabit-android-builder` с
JDK 17 + Android SDK) — локально ставить JDK/Android SDK **не нужно**. Команды —
через `Makefile` в корне репозитория.

## Почему «при установке просят удалить»

Android ставит обновление поверх, только если новый APK подписан **тем же
ключом**, что установленный. Debug-сборки (`make apk-debug`) подписываются авто-ключом,
который непостоянен. Поэтому нужен **один постоянный release-ключ**, которым
подписываются все релизы (`make apk-release`).

---

## Однократная настройка ключа

### 1. Создать keystore (один раз, навсегда)

```bash
make keystore
```

Запустит `keytool` внутри Docker-образа (локальный JDK не нужен), задаст пароль и
пару вопросов (имя/организация — любые). Ключ появится в
`front/android/genhabit-release.keystore` и **игнорируется git**.

Затем `front\package.json` - `version`


### 2. Прописать пароли

```bash
cp front/android/keystore.properties.example front/android/keystore.properties
```

Заполнить `keystore.properties` своими значениями:

```properties
storeFile=genhabit-release.keystore   # путь ОТНОСИТЕЛЬНО android/
storePassword=<пароль хранилища>
keyAlias=genhabit
keyPassword=<пароль ключа>
```

`keystore.properties` и `*.keystore` в git **не попадают** (см. `.gitignore`).
Gradle читает их в [`app/build.gradle`](app/build.gradle); если файла нет — release
собирается без нашей подписи (сборка не падает, но обновляться поверх не будет).

---

## Сборка

```bash
make apk-debug     # debug-APK  -> mobile/GenHabit-debug.apk (для быстрой проверки)
make apk-release   # ПОДПИСАННЫЙ release-APK -> mobile/GenHabit-release.apk
```

Каждая команда сама делает web-сборку (`npm run build`), `npx cap sync android` и
Gradle в контейнере. `make apk-release` требует ключ из шага выше.

Для Google Play нужен **AAB** — можно добавить аналогичный таргет с `bundleRelease`
(файл ляжет в `app/build/outputs/bundle/release/app-release.aab`).

### Первая установка после настройки подписи

Установленная сейчас копия подписана **другим** (debug) ключом — поэтому **один
раз** её придётся удалить, затем поставить `GenHabit-release.apk`. **После этого все
будущие релизы ставятся поверх без удаления.**

---

## ⚠️ Каждый следующий релиз

Перед сборкой поднять версию в [`app/build.gradle`](app/build.gradle) → `defaultConfig`:

```gradle
versionCode 2      // +1 на каждый релиз — ОБЯЗАТЕЛЬНО, иначе обновление не пройдёт
versionName "0.0.2" // человекочитаемая версия
```

Затем `make apk-release`. Держи `versionName` в синхроне с версией в UI
(`front/src/pages/SettingsPage.tsx`, строка «версия …»).

---

## ⚠️ Критично: береги ключ

- **Сохрани `front/android/genhabit-release.keystore` и оба пароля** в надёжном
  месте (менеджер паролей + бэкап файла вне репозитория).
- **Потеряешь ключ — обновлять это приложение больше нельзя никогда.** Придётся
  выпускать новое с другим `applicationId`, а всем пользователям — переустанавливать.
- Для Google Play включи **Play App Signing**: Google хранит ключ подписи, ты
  грузишь upload-ключом. Тогда потеря локального ключа не фатальна. Для
  RuStore / сайдлоада такой страховки нет — храни keystore сам.

---

## Идентификаторы

- `applicationId` / `namespace`: `com.genhabit.app` (см. [`app/build.gradle`](app/build.gradle))
- `appName`: `GenHabit` (см. [`../capacitor.config.json`](../capacitor.config.json))
