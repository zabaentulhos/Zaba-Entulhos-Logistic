FROM node:20-alpine

# Set workdir to match the monorepo root at New/
WORKDIR /app/New

# Copy package manifests first for better layer caching
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install all dependencies (root + workspaces)
RUN npm ci

# Copy all source files
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Build frontend (outputs to frontend/dist/)
RUN npm run build -w frontend

# Expose port
EXPOSE 3333

# Start backend (serves the built frontend as static files)
CMD ["npm", "run", "start", "-w", "backend"]
