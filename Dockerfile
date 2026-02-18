FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

COPY --from=0 /app/build ./build
COPY --from=0 /app/package*.json ./

EXPOSE 8080

CMD ["node", "start-simple.js"]
