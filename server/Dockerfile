FROM node:22-alpine

# Create a non-root user and group
RUN addgroup -S appuser && adduser -S -G appuser -h /app -s /sbin/nologin appuser

WORKDIR /app

# Ensure the appuser has permissions for /app
RUN chown appuser:appuser /app

# Copy package.json and package-lock.json first for better caching
COPY package*.json ./

# Install dependencies as root user
RUN npm install

RUN npm audit --audit-level=low

# Switch to the non-root user
USER appuser

# Copy the rest of the application code
COPY --chown=appuser:appuser . .

# Build the application
RUN npm run build

# Set environment variables
ENV NODE_ENV=production
ENV SERVER_PORT=3000
# https://nodejs.org/api/cli.html#--max-old-space-sizesize-in-megabytes
ENV MEMORY_LIMIT=512

# Expose the port
EXPOSE ${SERVER_PORT}

# Start the application
ENV NODE_OPTIONS="--max-old-space-size=${MEMORY_LIMIT}"
CMD npm start
