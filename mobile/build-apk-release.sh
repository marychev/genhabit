#!/usr/bin/env bash
# Сборка ПОДПИСАННОГО release-APK: web-сборка -> Capacitor sync -> Gradle в Docker.
# Требует ключ подписи: front/android/genhabit-release.keystore + keystore.properties
# (создать: make keystore). Без них release не подписан и не ставится «поверх».
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRONT="$ROOT/front"
IMAGE="genhabit-android-builder"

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
docker run --rm \
  -v "$FRONT":/project \
  -v genhabit-gradle-cache:/root/.gradle \
  -w /project/android \
  "$IMAGE" ./gradlew assembleRelease --no-daemon --console=plain

cp "$FRONT/android/app/build/outputs/apk/release/app-release.apk" "$ROOT/mobile/GenHabit-release.apk"
echo "==> готово: mobile/GenHabit-release.apk (подписан вашим ключом)"
