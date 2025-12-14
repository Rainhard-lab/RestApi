# Task Management REST API

Backend API untuk proyek akhir Pemrograman Web. Dibangun dengan Express, Prisma, SQLite (dev), JWT auth, validasi Joi, dan arsitektur MVC.

## Stack
- Node.js 18+
- Express.js
- Prisma ORM + SQLite (dev)
- JWT (jsonwebtoken) + bcrypt
- Joi untuk validasi
- Helmet, CORS, compression, morgan (logging)

## Persiapan & Menjalankan
1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` ke `.env` dan sesuaikan nilai (secret JWT wajib diganti di production).
3. Buat database & apply migration:
   ```bash
   npx prisma db execute --file prisma/migrations/0001_init/migration.sql --schema prisma/schema.prisma
   ```
   atau gunakan `npm run prisma:migrate` jika lingkungan mendukung Prisma Migrate.
4. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```
5. Jalankan seeder (membuat admin, user, dan data contoh):
   ```bash
   npm run prisma:seed
   ```
6. Jalankan server:
   ```bash
   npm run dev   # dengan nodemon
   # atau
   npm start
   ```

Server jalan di port `PORT` (default 3000) dengan prefix `/api`.

## Skrip NPM
- `npm run dev` — jalankan server dengan nodemon.
- `npm start` — jalankan server produksi.
- `npm run prisma:generate` — generate Prisma client.
- `npm run prisma:migrate` — jalankan migrasi (dev).
- `npm run prisma:deploy` — deploy migrasi (production).
- `npm run prisma:seed` / `npm run seed` — jalankan seeder.

## Kredensial Uji (dari seeder)
- Admin: `admin@example.com` / `AdminPass123!`
- User: `user1@example.com` / `UserPass123!` (tersedia user1..user4)

## Endpoint Penting
- Health check: `GET /api/health`
- Auth: register/login/refresh/me di `/api/auth`
- Resource utama: `/api/projects`, `/api/tasks`, `/api/labels` (CRUD + pagination/filter/search/sort)

Detail skema request/response ada di `API-DOCS.md`.

## Struktur Folder
```
prisma/           # schema, migrations, seed
src/
  config/         # prisma & jwt config
  controllers/    # logic tiap resource
  middleware/     # auth, logger, validation, error handler
  routes/         # definisi route
  validators/     # Joi schemas
  utils/          # helpers (pagination, token, response)
```

## Catatan Produksi
- Gunakan database Postgres di production dan set `DATABASE_URL`.
- Gunakan secret JWT unik dan kuat.
- Pertimbangkan rate limiting, log ke file/ELK, reverse proxy (Nginx), dan PM2 untuk process manager.

Informasi deployment ada di `DEPLOYMENT.md`.
