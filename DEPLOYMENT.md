# Laporan Deployment AWS EC2

## 1. Project Details
- **Repository GitHub:** https://github.com/Rainhard-lab/RestApi.git
- **Production URL:** <http://your-ec2-ip:3000/api>
- **Health Check:** <http://your-ec2-ip:3000/api/health>

## 2. Server Details (AWS EC2)
- **Instance ID:** i-06415875079038f88>
- **IP Address:** 44.200.94.224
- **Region:** us-east-1
- **OS:** Ubuntu Server 22.04 LTS
- **Instance Type:** t2.micro (atau setara)

## 3. Akun Testing (Seeder)
- **Admin:** admin@example.com / AdminPass123!
- **User:** user1@example.com / UserPass123!

## 4. Langkah Deployment
1. Launch EC2 (Ubuntu 22.04), buka SG port 22, 80, 3000.
2. SSH: `ssh -i key.pem ubuntu@<ip-publik>`
3. Update & tools:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y curl git build-essential
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   sudo npm install -g pm2
   ```
4. Clone & install:
   ```bash
   git clone <isi-url-repo> app
   cd app
   npm install
   ```
5. Setup environment:
   ```bash
   cp .env.example .env
   nano .env   # isi JWT secrets kuat, DATABASE_URL
   export NODE_ENV=production
   ```
6. Database (pilih sesuai DB):
   - SQLite (fallback cepat):
     ```bash
     npx prisma db execute --file prisma/migrations/0001_init/migration.sql --schema prisma/schema.prisma
     ```
   - Postgres (jika pakai): set `DATABASE_URL` lalu
     ```bash
     npx prisma migrate deploy
     ```
   - Seeder (opsional prod):
     ```bash
     npm run prisma:seed
     ```
7. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```
8. Start dengan PM2:
   ```bash
   pm2 start src/index.js --name "task-api"
   pm2 save
   pm2 startup systemd   # ikuti instruksi yang muncul
   ```

## 5. Konfigurasi Environment (list variabel)
- NODE_ENV
- PORT
- DATABASE_URL
- JWT_SECRET
- JWT_EXPIRES_IN
- JWT_REFRESH_SECRET
- JWT_REFRESH_EXPIRES_IN
