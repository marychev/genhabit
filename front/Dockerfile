# Dev-образ для фронтенда GenHabit (Vite + React)
FROM node:20-alpine

WORKDIR /app

# Сначала зависимости — чтобы слой кэшировался, пока манифесты не меняются.
# npm ci ставит ровно зафиксированное в lock-файле дерево (без резолвинга версий).
COPY package.json package-lock.json ./
RUN npm ci

# Остальной код монтируется volume'ом в docker-compose (hot-reload)
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
