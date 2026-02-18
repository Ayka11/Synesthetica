# Use Node 20 LTS (stable, not EOL)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Debug: show we're building
RUN echo "=== Dockerfile: Starting build ==="

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies (skip dev deps in production)
RUN npm install --production --no-optional || echo "No package.json - skipping install"

# Copy your application code
COPY app-test.js .

# Debug: show build complete and list files
RUN echo "=== Dockerfile: Build complete ==="
RUN ls -la

# Informational (Render uses dashboard port setting)
EXPOSE 9000

# Start the app with wrapper to force output
CMD ["node", "app-test.js"]
