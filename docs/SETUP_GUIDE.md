# EduHub Setup Guide

Complete step-by-step guide to set up and run the College Management System.

## Prerequisites

### System Requirements
- **Node.js**: v18 or higher
- **PostgreSQL**: v12 or higher
- **PNPM**: v8 or higher (or NPM v8+)
- **Git**: For cloning the repository
- **RAM**: Minimum 2GB
- **Disk Space**: Minimum 500MB

### Development Tools (Recommended)
- **VSCode** with extensions:
  - Prisma
  - Thunder Client (API testing)
  - Postman (API testing)
- **pgAdmin** or **DBeaver** (Database management)

## Installation Steps

### 1. Install Dependencies

```bash
# Using PNPM (recommended)
pnpm install

# Or using NPM
npm install

# Or using Yarn
yarn install
```

This will install all backend and frontend dependencies.

### 2. PostgreSQL Setup

#### Option A: Local Installation

**On macOS (with Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**On Ubuntu/Debian:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**On Windows:**
- Download from https://www.postgresql.org/download/windows/
- Run installer and follow setup wizard
- Remember the password for `postgres` user

#### Option B: Using Docker

```bash
docker run --name postgres-cms \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cms_lms_db \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cms_lms_db;

# Create user with password (optional)
CREATE USER cms_user WITH PASSWORD 'secure_password_123';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE cms_lms_db TO cms_user;

# Exit psql
\q
```

Or using GUI tools like pgAdmin.

### 4. Environment Configuration

#### Root `.env` File

Create `.env` in project root:

```env
# Database Connection
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cms_lms_db"

# JWT Configuration
JWT_SECRET="your-super-secret-key-min-32-characters-for-production"
JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-characters"
JWT_EXPIRY="24h"
JWT_REFRESH_EXPIRY="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"

# CORS Configuration
CORS_ORIGIN="http://localhost:8080"

# Optional: Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@eduhub.com"

# Optional: File Upload (Cloudinary)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

#### Frontend `.env` File

Create `.env` in project root (or `client/.env`):

```env
VITE_API_URL=http://localhost:8080/api
```

### 5. Database Migration

#### Generate Prisma Client

```bash
pnpm prisma generate
```

#### Run Migrations

```bash
# Create migration from schema
pnpm prisma migrate dev --name init

# Or reset database (warning: deletes all data)
pnpm prisma migrate reset
```

#### View Database

```bash
# Open Prisma Studio
pnpm prisma studio
```

Opens at http://localhost:5555 - Visual database editor.

### 6. Seed Sample Data (Optional)

Create `prisma/seed.ts`:

```typescript
import { PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../server/utils/password";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: "Sample College",
      email: "college@example.com",
      phone: "1234567890",
      address: "123 Main Street",
    },
  });

  console.log(`✅ Created tenant: ${tenant.id}`);

  // Create super admin user
  const adminPassword = await hashPassword("password123");
  const superAdmin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      password: adminPassword,
      firstName: "Admin",
      lastName: "User",
      role: UserRole.SUPER_ADMIN,
    },
  });

  console.log(`✅ Created super admin: ${superAdmin.id}`);

  // Create college admin
  const collegeAdminPassword = await hashPassword("password123");
  const collegeAdmin = await prisma.user.create({
    data: {
      email: "college@example.com",
      password: collegeAdminPassword,
      firstName: "College",
      lastName: "Admin",
      role: UserRole.COLLEGE_ADMIN,
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created college admin: ${collegeAdmin.id}`);

  // Create department
  const department = await prisma.department.create({
    data: {
      name: "Computer Science",
      code: "CS",
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created department: ${department.id}`);

  // Create teacher
  const teacherPassword = await hashPassword("password123");
  const teacherUser = await prisma.user.create({
    data: {
      email: "teacher@example.com",
      password: teacherPassword,
      firstName: "Teacher",
      lastName: "User",
      role: UserRole.TEACHER,
      tenantId: tenant.id,
    },
  });

  const teacher = await prisma.teacher.create({
    data: {
      userId: teacherUser.id,
      departmentId: department.id,
      tenantId: tenant.id,
      qualifications: "M.Tech",
      experience: 5,
    },
  });

  console.log(`✅ Created teacher: ${teacher.id}`);

  // Create academic year
  const academicYear = await prisma.academicYear.create({
    data: {
      year: "2024-2025",
      startDate: new Date("2024-06-01"),
      endDate: new Date("2025-05-31"),
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created academic year: ${academicYear.id}`);

  // Create batch
  const batch = await prisma.batch.create({
    data: {
      name: "B.Tech 2024",
      academicYearId: academicYear.id,
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created batch: ${batch.id}`);

  // Create section
  const section = await prisma.section.create({
    data: {
      name: "A",
      batchId: batch.id,
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created section: ${section.id}`);

  // Create student
  const studentPassword = await hashPassword("password123");
  const studentUser = await prisma.user.create({
    data: {
      email: "student@example.com",
      password: studentPassword,
      firstName: "Student",
      lastName: "User",
      role: UserRole.STUDENT,
      tenantId: tenant.id,
    },
  });

  const student = await prisma.student.create({
    data: {
      userId: studentUser.id,
      rollNumber: "CS-2024-001",
      batchId: batch.id,
      sectionId: section.id,
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created student: ${student.id}`);

  console.log("🎉 Seeding completed!");
}

main()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

Run seed:

```bash
pnpm prisma db seed
```

## Running the Application

### Development Mode

```bash
# Start both frontend and backend with hot reload
pnpm dev
```

Runs on:
- Frontend: http://localhost:8080
- Backend API: http://localhost:8080/api
- Prisma Studio: http://localhost:5555

### Production Build

```bash
# Build frontend and backend
pnpm build

# Build only frontend
pnpm build:client

# Build only backend
pnpm build:server
```

Output in `dist/` directory.

### Production Server

```bash
# Start production server
pnpm start
```

## Testing the Application

### Using Login Page

1. Open http://localhost:8080/login
2. Enter credentials:
   - Email: `admin@example.com`
   - Password: `password123`
3. Click "Sign In"

### Using Postman

1. Import `docs/POSTMAN_COLLECTION.json` in Postman
2. Set variables:
   - `baseUrl`: http://localhost:8080/api
   - `tenantId`: From create tenant response
3. Start testing endpoints

### Using cURL

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'

# Get departments (requires token)
curl -X GET http://localhost:8080/api/departments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Troubleshooting

### "connect ECONNREFUSED"

**Problem**: Cannot connect to PostgreSQL
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions**:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql  # Linux
brew services list | grep postgres  # macOS

# Start PostgreSQL
sudo systemctl start postgresql  # Linux
brew services start postgresql@15  # macOS

# Verify connection
psql -U postgres -d cms_lms_db
```

### "relation does not exist"

**Problem**: Tables not created
```
Error: relation "users" does not exist
```

**Solutions**:
```bash
# Run migrations
pnpm prisma migrate dev

# Or reset and recreate
pnpm prisma migrate reset
```

### "EADDRINUSE"

**Problem**: Port 8080 or 3000 already in use
```
Error: listen EADDRINUSE: address already in use :::8080
```

**Solutions**:
```bash
# Kill process on port (macOS/Linux)
lsof -ti:8080 | xargs kill -9

# Or change port in .env
PORT=3001
```

### "Cannot find module"

**Problem**: Dependencies not installed
```
Error: Cannot find module 'express'
```

**Solutions**:
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Or clear cache
pnpm store prune
```

### "Invalid token"

**Problem**: JWT token expired or invalid
```
Error: Invalid or expired token
```

**Solutions**:
1. Login again to get new token
2. Check JWT_SECRET matches in .env
3. Refresh token using `/api/auth/refresh-token`

## First Time Setup Checklist

- [ ] Install Node.js v18+
- [ ] Install PostgreSQL v12+
- [ ] Install PNPM or NPM
- [ ] Clone/download project
- [ ] Run `pnpm install`
- [ ] Create `.env` file
- [ ] Configure DATABASE_URL
- [ ] Create PostgreSQL database
- [ ] Run `pnpm prisma migrate dev`
- [ ] Optionally seed data: `pnpm prisma db seed`
- [ ] Start dev server: `pnpm dev`
- [ ] Open http://localhost:8080/login
- [ ] Login with demo credentials
- [ ] Verify dashboard loads

## Next Steps After Setup

1. **Customize**:
   - Update brand colors in `tailwind.config.ts`
   - Modify theme in `client/global.css`
   - Add your logo/branding

2. **Configure**:
   - Set strong JWT secrets
   - Configure email service
   - Set up file upload (Cloudinary)
   - Configure CORS for production

3. **Deploy**:
   - Build: `pnpm build`
   - Deploy to Netlify, Vercel, or your server
   - Set production environment variables
   - Run migrations on production database

4. **Extend**:
   - Add more pages for placeholder routes
   - Implement Socket.io event handlers
   - Add file upload functionality
   - Implement email notifications
   - Add payment gateway

## Getting Help

- Check `README.md` for full documentation
- Review API endpoints in `docs/POSTMAN_COLLECTION.json`
- Check database schema in `prisma/schema.prisma`
- Review error logs in console

## Support

For issues:
1. Check this guide for troubleshooting
2. Review README.md
3. Check Prisma documentation
4. Review Express documentation
5. Check React Router documentation

---

**Happy coding! 🚀**
