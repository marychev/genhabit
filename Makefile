# GenHabit — команды для запуска через Docker.
# Использование: make up / make down / make logs ...

COMPOSE := docker compose

.DEFAULT_GOAL := up

## up: собрать и запустить все сервисы (фронт + бэк)
.PHONY: up
up:
	$(COMPOSE) up --build

## up-d: то же, но в фоне
.PHONY: up-d
up-d:
	$(COMPOSE) up --build -d

## back: поднять фронт + запаркованный бэкенд (Go/SQLite), для работы с синхронизацией
.PHONY: back
back:
	$(COMPOSE) --profile backend up --build

## down: остановить и удалить контейнеры
.PHONY: down
down:
	$(COMPOSE) down

## stop: остановить контейнеры без удаления
.PHONY: stop
stop:
	$(COMPOSE) stop

## restart: перезапустить сервисы
.PHONY: restart
restart:
	$(COMPOSE) restart

## build: только собрать образы
.PHONY: build
build:
	$(COMPOSE) build

## logs: смотреть логи всех сервисов
.PHONY: logs
logs:
	$(COMPOSE) logs -f

## logs-front / logs-back: логи конкретного сервиса
.PHONY: logs-front
logs-front:
	$(COMPOSE) logs -f front

.PHONY: logs-back
logs-back:
	$(COMPOSE) logs -f back

## ps: статус контейнеров
.PHONY: ps
ps:
	$(COMPOSE) ps

## clean: остановить и удалить контейнеры вместе с volume'ами
.PHONY: clean
clean:
	$(COMPOSE) down -v

## apk: собрать debug-APK для Android (Capacitor + Gradle в Docker) -> mobile/GenHabit-debug.apk
.PHONY: apk
apk:
	bash mobile/build-apk.sh

## help: список команд
.PHONY: help
help:
	@grep -E '^## ' $(MAKEFILE_LIST) | sed 's/## //'
