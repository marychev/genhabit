#!/usr/bin/env bash
# Сборка debug-APK: web-сборка -> Capacitor sync -> Gradle в Docker.
# Android SDK в систему ставить не нужно — всё внутри образа genhabit-android-builder.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRONT="$ROOT/front"
IMAGE="genhabit-android-builder"

echo "==> web build (vite)"
( cd "$FRONT" && npm run build )

echo "==> capacitor sync android"
( cd "$FRONT" && npx cap sync android )

echo "==> ensure builder image"
docker image inspect "$IMAGE" >/dev/null 2>&1 \
  || docker build -f "$ROOT/mobile/android.Dockerfile" -t "$IMAGE" "$ROOT/mobile"

echo "==> gradle assembleDebug (в контейнере)"
# Одной строкой намеренно: многострочный перенос легко ломается редактором
# (обрыв «--console=plain» → «=plain: command not found»).
docker run --rm -v "$FRONT":/project -v genhabit-gradle-cache:/root/.gradle -w /project/android "$IMAGE" ./gradlew assembleDebug --no-daemon --console=plain

cp "$FRONT/android/app/build/outputs/apk/debug/app-debug.apk" "$ROOT/mobile/GenHabit-debug.apk"
echo "==> готово: mobile/GenHabit-debug.apk"
