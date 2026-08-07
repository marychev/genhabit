# Dev-образ для фронтенда GenHabit (Vite + React)
FROM node:20-alpine

WORKDIR /app

# Сначала зависимости — чтобы слой кэшировался, пока package.json не меняется
COPY package.json ./
RUN npm install

# Остальной код монтируется volume'ом в docker-compose (hot-reload)
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
