# Flora Monorepo

Flora is a flower store platform with a Next.js storefront and a NestJS API.

## Structure
- apps/web: Next.js App Router storefront
- apps/api: NestJS API with Prisma and PostgreSQL

## Local development
1) Install dependencies

```bash
npm install
```

2) Start infrastructure (Postgres)

Images default to local filesystem storage (no MinIO/S3 required). If you want S3/MinIO instead, set `STORAGE_DRIVER=s3` in `apps/api/.env` and configure `S3_*`.

```bash
docker compose up -d
```

3) Configure environment files

```bash
copy apps\api\.env.example apps\api\.env
copy apps\web\.env.example apps\web\.env.local
```

4) Run Prisma migration and seed

```bash
cd apps\api
npx prisma migrate dev --name init
npx prisma db seed
```

5) Run the apps

```bash
npm run dev
```

Or in separate terminals:

```bash
npm run dev:api
npm run dev:web
```

API default admin credentials (seeded):
- Email: admin@flora.local
- Password: FloraAdmin123!

Admin portal access:
- Set ADMIN_PORTAL_KEY in apps/web/.env.local and apps/api/.env.
- Admin login now enforces 2FA setup on first login.

## API endpoints (starter)
- POST /admin/auth/login
- POST /admin/auth/2fa/confirm
- POST /admin/auth/refresh
- POST /admin/auth/logout (admin)
- GET /categories
- GET /products
- POST /products (admin)
- POST /cart
- POST /cart/:id/items
- POST /orders/checkout
- GET /orders/:id
- GET /admin/orders (admin)
- PATCH /admin/orders/:id (admin)

## Notes
- Images are stored as object keys in Prisma, and are served via `GET /api/storage/*` when using local storage.
- For S3/MinIO, configure `STORAGE_DRIVER=s3` + `S3_*`, and set a public base URL in `apps/web/.env.local` (e.g. `NEXT_PUBLIC_S3_PUBLIC_URL`).

## Vercel deployment
- Deploy `apps/web`, not `apps/web-vue`.
- Set `NEXT_PUBLIC_API_URL` in Vercel to your real API origin, for example `https://api.your-domain.com/api`.
- Do not leave `NEXT_PUBLIC_API_URL` unset in production. `localhost` only works for local development.
- If your API stores uploads on the local filesystem, those files must be reachable from the deployed API host. For durable production uploads, prefer S3/MinIO and set `NEXT_PUBLIC_S3_PUBLIC_URL`.
