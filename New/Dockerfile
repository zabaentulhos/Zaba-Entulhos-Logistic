FROM node:20-alpine

WORKDIR /app

# Copy package manifests first for better layer caching
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install all workspace dependencies
RUN npm ci

# Copy all source files
COPY . .

# Build frontend so dist/ is available before the backend starts
RUN npm run build -w frontend

# Expose port
EXPOSE 3333

# Start backend (serves the built frontend as static files)
CMD ["npm", "run", "start", "-w", "backend"]
