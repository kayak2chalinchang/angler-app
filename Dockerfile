# Stage 1: Build static Vite PWA
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve with lightweight Nginx on port 80 (supports runtime SYNC_API_BASE env var on Sealos)
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

RUN printf '#!/bin/sh\nset -e\nBASE="${SYNC_API_BASE:-}"\nESCAPED=$(printf "%%s" "$BASE" | sed "s/\\\\\\\\/\\\\\\\\\\\\\\\\/g; s/\\"/\\\\\\\\\\"/g")\nprintf "window.__ANGLER_SYNC_CONFIG__ = { apiBase: \\"%%s\\" };\\n" "$ESCAPED" > /usr/share/nginx/html/runtime-config.js\nexec nginx -g "daemon off;"\n' > /docker-entrypoint-angler.sh && chmod +x /docker-entrypoint-angler.sh

EXPOSE 80
CMD ["/docker-entrypoint-angler.sh"]
