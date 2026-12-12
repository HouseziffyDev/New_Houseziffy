# Houseziffy – Backend

Express + Prisma + PostgreSQL API for Houseziffy.

## Endpoints
| Path | Methods |
|------|---------|
| `/api/properties` | GET, POST, PATCH, DELETE (`?id=`) |
| `/api/admin/properties` | GET |
| `/api/admin/me` | GET |
| `/api/admin-dashboard` | GET |
| `/api/db-test` | GET |
| `/health` | GET |

## Run locally
```bash
npm install
copy .env.example .env        # set DATABASE_URL to a reachable PostgreSQL database
npx prisma generate
npx prisma migrate deploy
npm run db:seed               # inserts 2 examples only if no properties exist
npm run dev                   # http://localhost:4000
```

## Environment variables
| Name | Purpose |
|------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `FRONTEND_URL` | Frontend origin(s) allowed by CORS (comma-separated) |
| `PORT` | Set automatically by most hosts |

## Deploy (Render / Railway)
- **Build command:** `npm install && npm run build && npx prisma migrate deploy`
- **Start command:** `npm start`
- Add `DATABASE_URL` and `FRONTEND_URL` as environment variables.
- Health check path: `/health`
