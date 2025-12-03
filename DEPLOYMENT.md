# EduHub Deployment Guide

This guide covers deploying your full-stack College Management System to production.

## Prerequisites

- PostgreSQL database (local, cloud-hosted, or managed service)
- Node.js 18+ environment
- Optional: Fly.io account (for this guide), Netlify, Vercel, or other hosting

## Deployment Options

### Option 1: Fly.io (Recommended for Full-Stack)

Fly.io runs both frontend and backend together with automatic scaling.

#### Step 1: Install Fly CLI

```bash
curl -L https://fly.io/install.sh | sh
```

#### Step 2: Create Fly App

```bash
flyctl apps create eduhub-app
```

#### Step 3: Set Environment Variables

```bash
# Set database URL (change username, password, host)
flyctl secrets set DATABASE_URL="postgresql://username:password@your-host:5432/eduhub_db"

# Set JWT secrets (use strong random values)
flyctl secrets set JWT_SECRET="$(openssl rand -base64 32)"
flyctl secrets set JWT_REFRESH_SECRET="$(openssl rand -base64 32)"

# Optional: Set other variables
flyctl secrets set CORS_ORIGIN="https://eduhub-app.fly.dev"
flyctl secrets set NODE_ENV="production"
```

#### Step 4: Deploy

```bash
flyctl deploy
```

The build will:
1. Install dependencies
2. Build frontend → `dist/spa/`
3. Build backend → `dist/server/node-build.mjs`
4. Start server on port 3000

#### Step 5: Verify Deployment

```bash
# Check logs
flyctl logs

# Visit your app
flyctl open
```

### Option 2: Railway.app

Railway is simpler and handles most of the setup automatically.

1. Connect GitHub repository
2. Select Node.js environment
3. Add PostgreSQL plugin
4. Set environment variables
5. Deploy automatically

### Option 3: Render.com

1. Connect GitHub repository
2. Create Web Service
3. Add PostgreSQL database
4. Set build command: `npm run build`
5. Set start command: `npm start`

### Option 4: Netlify + Separate Backend

Deploy frontend on Netlify and backend separately.

**Frontend:**
```bash
npm run build:client
# Deploy dist/spa/ to Netlify
```

**Backend:**
Deploy to Railway, Render, or Heroku using the start command: `npm start`

Set environment variable on Netlify:
```
VITE_API_URL=https://your-backend-url.com/api
```

## Environment Variables Required

### Production (.env on server)

```env
# Database (required)
DATABASE_URL="postgresql://user:password@host:5432/database"

# JWT (required - use strong values)
JWT_SECRET="min-32-character-random-string"
JWT_REFRESH_SECRET="min-32-character-random-string"
JWT_EXPIRY="24h"
JWT_REFRESH_EXPIRY="7d"

# Server
PORT=3000
NODE_ENV="production"

# CORS (set to your domain)
CORS_ORIGIN="https://your-domain.com"
```

## Database Setup

### Local PostgreSQL

```bash
# Create database
createdb eduhub_db

# Get connection string
DATABASE_URL="postgresql://username:password@localhost:5432/eduhub_db"
```

### Cloud Database Options

**Neon (Recommended for Postgres):**
- Sign up: https://neon.tech
- Create project
- Copy connection string
- Use as DATABASE_URL

**Supabase:**
- Sign up: https://supabase.com
- Create project
- Get PostgreSQL connection URL
- Use as DATABASE_URL

**AWS RDS:**
- Create RDS instance
- Get connection endpoint
- Format: `postgresql://user:password@endpoint:5432/dbname`

### Initialize Database

After deploying, run migrations:

```bash
# Connect to your server
ssh your-server

# Run migrations
npm run prisma migrate deploy

# Optional: seed demo data
npm run prisma db seed
```

Or use Fly.io command:

```bash
flyctl ssh console -C "npm run prisma migrate deploy"
```

## Build Process

The app builds in two stages:

### 1. Frontend Build
```bash
npm run build:client
# Outputs: dist/spa/
```

### 2. Backend Build
```bash
npm run build:server
# Outputs: dist/server/node-build.mjs
```

### 3. Production Start
```bash
npm start
# Runs: node dist/server/node-build.mjs
# Serves frontend from dist/spa/
# Listens on PORT (default 3000)
```

## Verification Checklist

- [ ] Environment variables set on hosting
- [ ] Database created and accessible
- [ ] Build succeeds locally: `npm run build`
- [ ] Can start locally: `npm start`
- [ ] Database migrations run successfully
- [ ] Login works with demo credentials
- [ ] API endpoints respond correctly
- [ ] Frontend assets load properly
- [ ] CORS allows your domain

## Troubleshooting

### "Failed to fetch" on login
- Backend server not running
- CORS not configured
- API endpoint not responding
- Database not connected

**Fix:**
```bash
# Check logs
flyctl logs

# Verify database
flyctl ssh console -C "psql"

# Check env vars
flyctl secrets list
```

### Database connection error
- DATABASE_URL not set
- Wrong credentials
- Database doesn't exist
- Network not accessible

**Fix:**
```bash
# Verify connection locally first
psql "your-database-url"

# Then set on server
flyctl secrets set DATABASE_URL="..."
```

### Frontend loads but API fails
- Server not running
- Build output missing
- Wrong PORT configuration

**Fix:**
```bash
# Rebuild and redeploy
npm run build
flyctl deploy --no-cache
```

### CORS errors
- Frontend domain not in CORS_ORIGIN
- Check error message for actual origin
- Update CORS_ORIGIN to match frontend URL

**Fix:**
```bash
flyctl secrets set CORS_ORIGIN="https://your-actual-domain.com"
flyctl deploy
```

## Performance Tips

1. **Enable Compression:** Express automatically gzips responses
2. **Database Indexing:** Prisma generates optimal indexes
3. **Connection Pooling:** Use PgBouncer for high traffic
4. **CDN:** Use Cloudflare in front of your app
5. **Monitoring:** Enable Fly.io metrics dashboard

## Security Checklist

- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS (automatic on Fly.io)
- [ ] Set CORS_ORIGIN to your domain only
- [ ] Database requires authentication
- [ ] Regular database backups enabled
- [ ] Keep dependencies updated
- [ ] Monitor error logs
- [ ] Rate limiting configured (optional)

## Monitoring & Logs

```bash
# View logs
flyctl logs

# Follow logs in real-time
flyctl logs -f

# SSH into machine
flyctl ssh console

# Check app status
flyctl status

# View metrics
flyctl metrics
```

## Scaling

```bash
# Scale to 3 machines
flyctl scale count 3

# Scale VM size
flyctl scale vm shared-cpu-1x

# Auto-scaling (optional)
flyctl autoscale set 1 3
```

## Rollback

```bash
# List releases
flyctl releases

# Rollback to previous version
flyctl releases rollback
```

## Custom Domain

```bash
# Add custom domain
flyctl certs add your-domain.com

# Verify DNS records shown by Fly
# Update your DNS provider accordingly
```

## Getting Help

- Fly.io Docs: https://fly.io/docs/
- Railway Docs: https://docs.railway.app/
- Render Docs: https://docs.render.com/
- EduHub Support: Check GETTING_STARTED.md

## Environment Variables Reference

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing key (32+ chars)
- `JWT_REFRESH_SECRET` - Refresh token key (32+ chars)

### Optional
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (default: production)
- `CORS_ORIGIN` - Frontend URL for CORS
- `JWT_EXPIRY` - Token expiry time (default: 24h)
- `JWT_REFRESH_EXPIRY` - Refresh token expiry (default: 7d)

## Next Steps

1. Choose hosting platform
2. Set up PostgreSQL database
3. Configure environment variables
4. Deploy using platform-specific instructions
5. Run database migrations
6. Test login and API endpoints
7. Monitor logs and metrics

## Deployment Walkthrough (Fly.io)

```bash
# 1. Install Fly CLI
curl -L https://fly.io/install.sh | sh

# 2. Login
flyctl auth login

# 3. Create app
flyctl apps create eduhub-app

# 4. Set secrets
flyctl secrets set DATABASE_URL="postgresql://..."
flyctl secrets set JWT_SECRET="$(openssl rand -base64 32)"
flyctl secrets set JWT_REFRESH_SECRET="$(openssl rand -base64 32)"

# 5. Deploy
flyctl deploy

# 6. Check status
flyctl status
flyctl logs

# 7. Open app
flyctl open
```

Your app is now running! 🚀

---

**Questions?** Check GETTING_STARTED.md or IMPLEMENTATION_SUMMARY.md
