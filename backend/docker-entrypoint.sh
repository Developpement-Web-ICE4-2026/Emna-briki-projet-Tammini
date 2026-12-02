#!/bin/sh
set -eu

npx prisma migrate deploy

if [ "${RUN_SEED:-false}" = "true" ]; then
  node /app/dist-seed/prisma/seed.js
fi

exec node /app/dist/server.js
