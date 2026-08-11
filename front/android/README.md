# GenHabit — сборка и подпись Android

Приложение — веб (Vite/React) в обёртке **Capacitor**. Android-проект здесь, в
`front/android/`. Ниже — как собрать релиз и, главное, как настроить подпись,
чтобы приложение **обновлялось поверх**, а не требовало удаления при установке.

## Почему «при установке просят удалить»

Android ставит обновление поверх, только если новый APK подписан **тем же
ключом**, что установленный. Debug-сборки подписываются авто-ключом
(`~/.android/debug.keystore`), который непостоянен и не равен release-ключу.
Поэтому нужен **один постоянный release-ключ**, которым подписываются все сборки.

---

## Однократная настройка ключа

### 1. Создать keystore (один раз, навсегда)

В папке `front/android/`:

```bash
keytool -genkey -v -keystore genhabit-release.keystore \
  -alias genhabit -keyalg RSA -keysize 2048 -validity 10000
```

Задаст пароль хранилища/ключа и пару вопросов (имя/организация — любые).
Файл `genhabit-release.keystore` появится в `android/` и **игнорируется git**.

### 2. Прописать пароли

```bash
cd front/android
cp keystore.properties.example keystore.properties
```

Заполнить `keystore.properties` своими значениями:

```properties
storeFile=genhabit-release.keystore   # путь ОТНОСИТЕЛЬНО android/
storePassword=<пароль хранилища>
keyAlias=genhabit
keyPassword=<пароль ключа>
```

Файл `keystore.properties` и `*.keystore` в git **не попадают** (см. `.gitignore`).
Gradle читает их в [`app/build.gradle`](app/build.gradle); если файла нет — release
собирается без нашей подписи (сборка не падает, но обновляться поверх не будет).

---

## Сборка релиза

```bash
cd front
npm run build            # свежая web-сборка (dist/)
npx cap sync android     # положить dist/ в android/
cd android
./gradlew assembleRelease
```

Готовый APK: `app/build/outputs/apk/release/app-release.apk` — подписан твоим ключом.

Для Google Play нужен **AAB**: `./gradlew bundleRelease`
→ `app/build/outputs/bundle/release/app-release.aab`.

### Первая установка после настройки подписи

Установленная сейчас копия подписана **другим** (debug) ключом — поэтому **один
раз** её придётся удалить, затем поставить `app-release.apk`. **После этого все
будущие релизы ставятся поверх без удаления.**

---

## Каждый следующий релиз

Перед сборкой поднять версию в [`app/build.gradle`](app/build.gradle) → `defaultConfig`:

```gradle
versionCode 2      // +1 на каждый релиз — ОБЯЗАТЕЛЬНО, иначе обновление не пройдёт
versionName "1.1"  // человекочитаемая версия
```

Затем повторить шаги из «Сборка релиза». Держи `versionCode` в синхроне с
`front/src/pages/SettingsPage.tsx` (строка «версия …»), чтобы номер в UI совпадал.

---

## ⚠️ Критично: береги ключ

- **Сохрани `genhabit-release.keystore` и оба пароля** в надёжном месте (менеджер
  паролей + бэкап файла вне репозитория).
- **Потеряешь ключ — обновлять это приложение больше нельзя никогда.** Придётся
  выпускать новое с другим `applicationId`, а всем пользователям — переустанавливать.
- Для Google Play включи **Play App Signing**: Google хранит ключ подписи, ты
  грузишь upload-ключом. Тогда потеря локального ключа не фатальна. Для
  RuStore / сайдлоада такой страховки нет — храни keystore сам.

---

## Идентификаторы

- `applicationId` / `namespace`: `com.genhabit.app` (см. [`app/build.gradle`](app/build.gradle))
- `appName`: `GenHabit` (см. [`../capacitor.config.json`](../capacitor.config.json))
