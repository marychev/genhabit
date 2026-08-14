#!/usr/bin/env bash
# Сборка ПОДПИСАННОГО release-APK: web-сборка -> Capacitor sync -> Gradle в Docker.
# Требует ключ подписи: front/android/genhabit-release.keystore + keystore.properties
# (создать: make keystore). Без них release не подписан и не ставится «поверх».
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRONT="$ROOT/front"
IMAGE="genhabit-android-builder"

# --- Напоминание: перед КАЖДЫМ релизом подними версию (versionCode ОБЯЗАТЕЛЬНО +1,
# иначе обновление «поверх» не встанет). Печатаем текущие значения из всех трёх
# файлов, чтобы было видно, что менять. Пример: было 0.0.1 → стало 0.0.2.
strip() { sed 's/^[[:space:]]*//'; }
echo "============================================================"
echo "  ПРОВЕРЬ ВЕРСИЮ перед релизом! Подними её в 3 файлах:"
echo "    • front/package.json"
echo "        $(grep -m1 '\"version\"' "$FRONT/package.json" | strip)"
echo "    • front/android/app/build.gradle"
echo "        $(grep -m1 'versionCode' "$FRONT/android/app/build.gradle" | strip)   <- +1 ОБЯЗАТЕЛЬНО"
echo "        $(grep -m1 'versionName' "$FRONT/android/app/build.gradle" | strip)"
echo "    • front/src/pages/SettingsPage.tsx"
echo "        $(grep -m1 'версия' "$FRONT/src/pages/SettingsPage.tsx" | strip)"
echo ""
echo "  Пример: увеличил 0.0.1 → 0.0.2. Держи значения в синхроне."
echo "============================================================"
sleep 5
if [ ! -f "$FRONT/android/keystore.properties" ] || [ ! -f "$FRONT/android/genhabit-release.keystore" ]; then
  echo "!! Нет ключа подписи (front/android/genhabit-release.keystore + keystore.properties)."
  echo "   Сначала: make keystore, затем заполни keystore.properties. См. front/android/README.md"
  exit 1
fi

echo "==> web build (vite)"
( cd "$FRONT" && npm run build )

echo "==> capacitor sync android"
( cd "$FRONT" && npx cap sync android )

echo "==> ensure builder image"
docker image inspect "$IMAGE" >/dev/null 2>&1 \
  || docker build -f "$ROOT/mobile/android.Dockerfile" -t "$IMAGE" "$ROOT/mobile"

echo "==> gradle assembleRelease (в контейнере)"
# Одной строкой намеренно: многострочный перенос легко ломается редактором
# (обрыв «--console=plain» → «=plain: command not found»).
docker run --rm -v "$FRONT":/project -v genhabit-gradle-cache:/root/.gradle -w /project/android "$IMAGE" ./gradlew assembleRelease --no-daemon --console=plain

cp "$FRONT/android/app/build/outputs/apk/release/app-release.apk" "$ROOT/mobile/GenHabit-release.apk"
echo "==> готово: mobile/GenHabit-release.apk (подписан вашим ключом)"
