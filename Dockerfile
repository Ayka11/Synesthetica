FROM node:16
WORKDIR /app
COPY app.js .
EXPOSE 3000
CMD ["node", "app.js"]
