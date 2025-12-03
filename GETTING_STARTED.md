# Getting Started with EduHub 🚀

Welcome to EduHub - A complete College Management System (CMS + LMS)!

This guide will get you up and running in **5-10 minutes**.

## Prerequisites

Before you start, make sure you have installed:

- ✅ **Node.js 18+** - [Download](https://nodejs.org/)
- ✅ **PostgreSQL 12+** - [Download](https://www.postgresql.org/download/)
- ✅ **Git** - [Download](https://git-scm.com/)
- ✅ **PNPM** (recommended) or **NPM**
  ```bash
  npm install -g pnpm
  ```

## Step 1: Install Dependencies (1 min)

```bash
# Install all packages
pnpm install

# Or with NPM
npm install
```

## Step 2: Setup Database (2 min)

### Create PostgreSQL Database

**Option A: Using psql (command line)**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cms_lms_db;

# Exit
\q
```

**Option B: Using pgAdmin (GUI)**
1. Open pgAdmin
2. Right-click "Databases" → "Create" → "Database"
3. Name: `cms_lms_db`
4. Click "Save"

### Create .env File

```bash
# Copy example file
cp .env.example .env

# Edit .env and update DATABASE_URL
# Change this line to match your PostgreSQL setup:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cms_lms_db"
```

If you're unsure about your PostgreSQL credentials:
- Default user: `postgres`
- Default password: (leave blank or whatever you set during install)
- Default host: `localhost`
- Default port: `5432`
- Database: `cms_lms_db`

## Step 3: Setup Database Schema (2 min)

```bash
# Generate Prisma client
pnpm prisma generate

# Run database migrations
pnpm prisma migrate dev --name init

# (Optional) Seed demo data
pnpm prisma db seed
```

This will:
- ✅ Create all 21 database tables
- ✅ Set up relationships
- ✅ Create demo data (optional)

## Step 4: Start the Application (1 min)

```bash
# Start both frontend and backend
pnpm dev
```

You should see:
```
✨ Vite dev server running at:
  ➜ Local: http://localhost:8080
```

## Step 5: Open in Browser (30 sec)

Open your browser to: **http://localhost:8080/login**

You should see the beautiful EduHub login page! 🎨

## Step 6: Login with Demo Credentials

Choose any of these accounts:

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | admin@example.com | password123 |
| **College Admin** | college1@example.com | password123 |
| **Teacher** | teacher1@example.com | password123 |
| **Student** | student1@example.com | password123 |

Click "Sign In" and explore the dashboard! 🎓

## What You Should See

### Super Admin Dashboard
- College management section
- System analytics
- All users overview

### College Admin Dashboard
- Department management
- Student & Teacher lists
- Course setup
- Fee overview
- Announcements

### Teacher Dashboard
- My Classes
- Assignments to grade
- Student attendance
- Exam management

### Student Dashboard
- My Classes
- Pending Assignments
- Attendance view
- Exam results

## Verify Everything Works

### ✅ Checklist

- [ ] Database created and migrations ran
- [ ] Application started (`pnpm dev`)
- [ ] Can access http://localhost:8080/login
- [ ] Login page loads beautifully
- [ ] Can login with demo credentials
- [ ] Dashboard shows role-specific content
- [ ] Sidebar navigation is visible
- [ ] Can navigate between pages

## Troubleshooting

### "connect ECONNREFUSED" error

**Problem**: PostgreSQL not running or wrong credentials

**Solution**:
```bash
# Check if PostgreSQL is running
# macOS:
brew services list | grep postgres

# Ubuntu:
sudo systemctl status postgresql

# Start PostgreSQL if needed
# macOS:
brew services start postgresql@15

# Ubuntu:
sudo systemctl start postgresql

# Verify connection
psql -U postgres -d cms_lms_db
```

### "relation does not exist" error

**Problem**: Database tables not created

**Solution**:
```bash
# Run migrations again
pnpm prisma migrate dev

# Or reset and restart
pnpm prisma migrate reset
```

### Port 8080 already in use

**Problem**: Another app using port 8080

**Solution**:
```bash
# Kill process (macOS/Linux)
lsof -ti:8080 | xargs kill -9

# Or use different port
# Edit vite.config.ts and change port to 8081
```

### Cannot find module errors

**Problem**: Dependencies not fully installed

**Solution**:
```bash
# Clean and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Regenerate Prisma
pnpm prisma generate
```

## Next Steps

### 📖 Learn More
1. Read [README.md](./README.md) for full documentation
2. Check [docs/SETUP_GUIDE.md](./docs/SETUP_GUIDE.md) for detailed setup
3. Review [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system design
4. Import [docs/POSTMAN_COLLECTION.json](./docs/POSTMAN_COLLECTION.json) in Postman

### 🎨 Customize
1. Update colors in [client/global.css](./client/global.css)
2. Add your logo in [client/components/Sidebar.tsx](./client/components/Sidebar.tsx)
3. Change theme colors in [tailwind.config.ts](./tailwind.config.ts)

### 🔌 Extend Features
1. Add more pages to handle placeholder routes
2. Implement real Socket.io event handlers
3. Add file upload functionality
4. Setup email notifications
5. Add payment gateway integration

### 🚀 Deploy
When ready to deploy:
```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

See [README.md](./README.md) for deployment options (Netlify, Vercel, etc.)

## File Structure Guide

```
Key files to know:
├── client/pages/         # Page components (Login, Dashboard, etc)
├── server/routes/        # API endpoints
├── server/services/      # Business logic
├── prisma/schema.prisma  # Database schema
├── .env                  # Your configuration (don't commit)
└── package.json          # Project dependencies
```

## Tips

### 💡 Use Prisma Studio

View your database visually:
```bash
pnpm prisma studio
```

Opens at: http://localhost:5555

### 💡 View API Endpoints

Postman collection is at: `docs/POSTMAN_COLLECTION.json`
1. Download Postman: https://www.postman.com/
2. Import the collection file
3. Test all endpoints

### 💡 Monitor Dev Server

The terminal shows:
- Hot module replacement (HMR) updates
- Build errors
- Backend logs
- Database connection status

### 💡 Check TypeScript Errors

```bash
# Type checking
pnpm typecheck

# Format code
pnpm format.fix
```

## Common Tasks

### Change database
Edit `.env`:
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

### Reset database
```bash
# WARNING: Deletes all data!
pnpm prisma migrate reset
```

### Add new user manually
Login as College Admin → Navigate to Students → Add Student

### View database tables
```bash
pnpm prisma studio
```

### Check API responses
Use Postman (import collection) or:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password123"}'
```

## Support

- 📚 **Documentation**: See `/docs` folder
- 🐛 **Troubleshooting**: See section above
- 🔍 **Architecture**: Check [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 🎓 **Learn More**: See [README.md](./README.md)

## You're Ready! 🎉

Your College Management System is now running!

**Next command to run:**
```bash
pnpm dev
```

Then visit: **http://localhost:8080/login**

---

**Questions?** Check the documentation files in the `/docs` folder!

**Happy coding! 🚀**
