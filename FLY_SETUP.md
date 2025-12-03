# Fix Your Fly.io Deployment in 5 Minutes

Your app is deployed on Fly.io but the backend API isn't responding because:
- ❌ No database configured
- ❌ Missing environment variables
- ❌ No JWT secrets set

## Quick Fix

### Step 1: Add PostgreSQL Database

**Option A: Fly.io PostgreSQL (Recommended)**

```bash
# Create a PostgreSQL database on Fly.io
flyctl postgres create

# Or if you already have one, attach it:
flyctl postgres attach postgres-app-name
```

**Option B: External Database (Neon, Supabase, etc)**

If using Neon or Supabase:
1. Create a PostgreSQL database
2. Copy the connection string
3. Skip to Step 2 with that string

### Step 2: Set Environment Variables

```bash
# Login to Fly.io first
flyctl auth login

# Set database URL
flyctl secrets set DATABASE_URL="postgresql://user:password@host:5432/eduhub_db"

# Generate and set JWT secrets
flyctl secrets set JWT_SECRET="$(openssl rand -base64 32)"
flyctl secrets set JWT_REFRESH_SECRET="$(openssl rand -base64 32)"

# Set other variables
flyctl secrets set CORS_ORIGIN="https://YOUR_APP_NAME.fly.dev"
flyctl secrets set NODE_ENV="production"
```

### Step 3: Deploy Again

```bash
flyctl deploy
```

### Step 4: Run Database Migrations

```bash
# SSH into your Fly app and run migrations
flyctl ssh console -C "npm run prisma migrate deploy"

# Optional: Seed demo data
flyctl ssh console -C "npm run prisma db seed"
```

### Step 5: Test It!

1. Go to: `https://YOUR_APP_NAME.fly.dev/login`
2. Use demo credentials:
   - Email: `admin@example.com`
   - Password: `password123`
3. Login should work! ✅

## Verify It's Working

```bash
# Check logs for errors
flyctl logs

# Check app status
flyctl status

# Test the health endpoint
curl https://YOUR_APP_NAME.fly.dev/api/health
```

## If Still Having Issues

```bash
# SSH into app and check environment
flyctl ssh console

# Inside console:
env | grep DATABASE_URL
env | grep JWT_SECRET
ls -la dist/

# Test database connection
psql "$DATABASE_URL"

# Check if server is running
ps aux | grep node
```

## Common Errors

**"Failed to fetch" on login page:**
- Database not set up → Run Step 1 & 2
- Migrations not run → Run Step 4
- Wrong DATABASE_URL → Check `flyctl secrets list`

**"Relation does not exist" error:**
- Migrations didn't run → Run Step 4 again
- Wrong database → Check DATABASE_URL points to correct DB

**"CORS error":**
- CORS_ORIGIN not set → Run `flyctl secrets set CORS_ORIGIN="..."`
- Deploy again → `flyctl deploy`

## Database Options

### Fastest: Use Fly.io's PostgreSQL
```bash
flyctl postgres create
```

### Free: Use Neon (5GB free)
1. Sign up: https://neon.tech
2. Create project
3. Copy connection string
4. `flyctl secrets set DATABASE_URL="copy-pasted-string"`

### Production: Use Supabase
1. Sign up: https://supabase.com  
2. Create project
3. Copy PostgreSQL URL
4. `flyctl secrets set DATABASE_URL="copy-pasted-string"`

## Done! 🎉

Your app should now be fully functional. If you see the dashboard after login, everything is working!

### Next Steps
- Customize the app branding
- Add more users/colleges
- Configure email notifications
- Set up monitoring

---

**Questions?** See DEPLOYMENT.md for full guide.
