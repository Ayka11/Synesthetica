# Use Node 20 LTS (stable, not EOL)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies (skip dev deps in production)
RUN npm install --production --no-optional || echo "No package.json - skipping install"

# Copy your application code
COPY . .

# Force some output during Docker build
RUN echo "Dockerfile build complete - starting app..."

# Informational (Render uses dashboard port setting)
EXPOSE 3000

# Start the app (array form is best practice)
CMD ["node", "app.js"]
