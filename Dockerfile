# Use Node 22 LTS + alpine for latest compatibility
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files first (for better layer caching)
COPY package*.json ./

# Install dependencies (only production)
RUN npm install --production --no-optional

# Copy the rest of your code
COPY . .

# Expose port (informational only - Render uses env PORT)
EXPOSE 3000

# Run the app (use array syntax)
CMD ["node", "app.js"]
