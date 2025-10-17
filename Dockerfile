FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY src ./src
COPY tsconfig.json ./

RUN npm run compile

RUN npm prune --production

EXPOSE 4000

CMD ["node", "./dist/server.js"]
