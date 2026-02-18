# Use current LTS Node + small alpine base
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files first for caching
COPY package*.json ./

# Install deps (skip dev deps in production)
RUN npm ci --production --no-optional || npm install --production --no-optional

# Copy your application code
COPY . .

# Informational (Render uses dashboard port setting)
EXPOSE 3000

# Start the app (array form is best practice)
CMD ["node", "app.js"]
