FROM node:22-alpine AS build
ARG BUILD_VERSION=unknown
ARG BUILD_REVISION=unknown
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm run check
RUN BUILD_VERSION="$BUILD_VERSION" BUILD_REVISION="$BUILD_REVISION" node scripts/write-build-info.mjs _site/build.json

# 静态产物；Caddyfile 由 ops-infra 在运行时挂载到 /etc/caddy/Caddyfile。
FROM caddy:2-alpine
COPY --from=build /app/_site /srv
