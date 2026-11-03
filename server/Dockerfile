FROM node:22-alpine

RUN apk add --no-cache postgresql16-client

WORKDIR /app

COPY package*.json ./
RUN npm ci

RUN npm install -g nodemon

COPY prisma/ ./prisma/
RUN npx prisma generate

COPY tsconfig.json ./
COPY .env ./

COPY src/ ./src/

EXPOSE 3000

CMD ["nodemon", "--legacy-watch", "--watch", "src", "--ext", "ts", "--exec", "node node_modules/tsx/dist/cli.mjs src/server.ts"]
