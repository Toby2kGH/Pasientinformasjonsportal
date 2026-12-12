#!/bin/sh
# Bygg på Vercel: databaseoppdateringer, eksempeldata (bare det som mangler) og app.
set -e

# Neon-databaser fra Vercel gir en delt («pooled») adresse i DATABASE_URL og en
# direkte i DATABASE_URL_UNPOOLED. Migreringer trenger den direkte.
if [ -n "$DATABASE_URL_UNPOOLED" ]; then
  export DATABASE_URL="$DATABASE_URL_UNPOOLED"
fi

if [ -z "$DATABASE_URL" ]; then
  echo "Mangler DATABASE_URL: koble en PostgreSQL-database til prosjektet i Vercel (Storage)." >&2
  exit 1
fi

npx prisma migrate deploy
npx prisma db seed
npx next build
