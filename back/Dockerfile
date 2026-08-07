# Dev-образ для бэкенда GenHabit (Go)
FROM golang:1.25-alpine

WORKDIR /app

# Сначала модули — слой кэшируется, пока go.mod/go.sum не меняются
COPY go.mod go.sum ./
RUN go mod download

COPY . .

EXPOSE 8080

# Простой dev-запуск. Позже можно подключить air для авто-перезапуска.
CMD ["go", "run", "./cmd/server"]
