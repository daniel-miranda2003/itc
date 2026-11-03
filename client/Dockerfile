FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5173

CMD ["sh", "-c", "while :; do node node_modules/vite/bin/vite.js --host 0.0.0.0; sleep 0.3; done"]
