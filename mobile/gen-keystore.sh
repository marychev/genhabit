#!/usr/bin/env bash
# Создать постоянный release-ключ подписи (keytool внутри образа-сборщика —
# локальный JDK не нужен). Ключ кладётся в front/android/ и в git не попадает.
# ВНИМАНИЕ: ключ создаётся ОДИН раз навсегда. Потеряешь его — обновлять
# установленное приложение будет нельзя. Сохрани файл и пароли в надёжном месте.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRONT="$ROOT/front"
IMAGE="genhabit-android-builder"
KS_DIR="$FRONT/android"
KS_NAME="genhabit-release.keystore"

if [ -f "$KS_DIR/$KS_NAME" ]; then
  echo "!! Keystore уже существует: $KS_DIR/$KS_NAME"
  echo "   Не перезаписываю — иначе потеряешь возможность обновлять приложение."
  exit 1
fi

echo "==> ensure builder image"
docker image inspect "$IMAGE" >/dev/null 2>&1 \
  || docker build -f "$ROOT/mobile/android.Dockerfile" -t "$IMAGE" "$ROOT/mobile"

echo "==> keytool: создаём $KS_NAME (задай пароль, ответь на вопросы)"
docker run --rm -it \
  -v "$KS_DIR":/ks -w /ks \
  "$IMAGE" keytool -genkey -v \
    -keystore "$KS_NAME" \
    -alias genhabit -keyalg RSA -keysize 2048 -validity 10000

echo ""
echo "==> Ключ создан: front/android/$KS_NAME"
echo "    Теперь пропиши пароли:"
echo "      cp front/android/keystore.properties.example front/android/keystore.properties"
echo "    и впиши в keystore.properties свои storePassword / keyPassword."
echo "    СОХРАНИ файл ключа и пароли в надёжном месте (менеджер паролей + бэкап)."
