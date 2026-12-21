FROM node:22-alpine

WORKDIR /app

# Needed to download the DocumentDB TLS CA bundle during build
RUN apk add --no-cache curl ca-certificates

# Install deps first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# Copy app source
COPY . .

# DocumentDB TLS certificate
RUN curl -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -o /app/global-bundle.pem

ENV NODE_ENV=production
ENV PORT=5000
ENV NODE_EXTRA_CA_CERTS=/app/global-bundle.pem

EXPOSE 5000

# Simple container health signal (optional but useful)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:5000/api/health',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

CMD ["node", "server.js"]