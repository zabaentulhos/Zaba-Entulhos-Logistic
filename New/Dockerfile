FROM node:20-alpine

WORKDIR /app

# Copia files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm ci

# Build frontend
RUN npm run build -w frontend

# Expose port
EXPOSE 3333

# Start backend (que vai servir frontend estático)
CMD ["npm", "run", "start", "-w", "backend"]
