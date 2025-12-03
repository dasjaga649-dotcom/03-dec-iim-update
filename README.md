# EduHub - College Management System (CMS + LMS)

A complete production-ready College Management System with integrated Learning Management System featuring real-time capabilities, multi-tenant architecture, and role-based dashboards.

## Features

### 🎓 Multi-Role Support
- **Super Admin**: Manage colleges, view analytics, system monitoring
- **College Admin**: Manage departments, students, teachers, academics
- **Teachers**: Manage classes, assignments, attendance, exams, chat with students
- **Students**: Access classes, submit assignments, view results, chat with teachers

### 🔐 Security
- JWT Authentication (Access + Refresh tokens)
- Bcrypt password hashing
- Role-based access control (RBAC)
- Multi-tenant data isolation
- Secure password reset flow

### 📚 Core Features
- **CMS Features**:
  - Department management
  - Student & Teacher management
  - Batch & Section management
  - Course & Subject management
  - Academic year configuration
  - Timetable management
  - Announcement system
  - Fee management

- **LMS Features**:
  - Course materials upload
  - Assignment submission & evaluation
  - Attendance tracking
  - Online exams (MCQ + subjective)
  - Result generation
  - Progress reports
  - Study materials library

- **Real-time Features**:
  - Socket.io chat (student ↔ teacher)
  - Real-time notifications
  - Typing indicators
  - Online status
  - Live class link sharing

## Tech Stack

### Backend
- **Node.js + Express** - Server framework
- **Prisma ORM** - Database management
- **PostgreSQL** - Database
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Bcryptjs** - Password hashing

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS 3** - Styling
- **Shadcn/UI** - Component library
- **React Router 6** - Routing
- **React Query** - Data fetching
- **Socket.io Client** - Real-time client
- **Recharts** - Data visualization

### Database Schema
Complete multi-tenant schema with tables for:
- Users, Roles, Departments
- Teachers, Students, Courses, Subjects
- Attendance, Assignments, Submissions
- Exams, Timetables, Fees
- Chat Messages, Notifications
- Study Materials

## Project Structure

```
project/
├── client/                    # React frontend
│   ├── components/           # Reusable components
│   │   ├── ui/              # Shadcn UI components
│   │   ├── Sidebar.tsx      # Navigation sidebar
│   │   ├── DashboardLayout.tsx
│   │   └── ProtectedRoute.tsx
│   ├── hooks/
│   │   └── useAuth.tsx      # Authentication hook
│   ├── lib/
│   │   ├── api.ts           # API client
│   │   └── utils.ts         # Utilities
│   ├── pages/               # Page components
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Departments.tsx
│   │   ├── Students.tsx
│   │   └── ...
│   ├── App.tsx              # App routing
│   └── global.css           # Global styles
│
├── server/                   # Express backend
│   ├── middleware/
│   │   ├── auth.ts          # JWT middleware
│   │   └── multiTenant.ts   # Tenant isolation
│   ├── routes/
│   │   ├── auth.ts          # Authentication routes
│   │   ├── tenants.ts       # Tenant management
│   │   ├── users.ts         # User management
│   │   └── academic.ts      # Academic routes
│   ├── services/
│   │   ├── authService.ts
│   │   ├── tenantService.ts
│   │   ├── userService.ts
│   │   └── academicService.ts
│   ├── utils/
│   │   ├── jwt.ts           # JWT utilities
│   │   └── password.ts      # Password hashing
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   └── index.ts             # Server setup
│
├── shared/                   # Shared types
│   └── api.ts
│
├── prisma/
│   └── schema.prisma        # Database schema
│
└── ...config files
```

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (local or remote)
- PNPM or NPM

### Step 1: Clone & Install

```bash
# Install dependencies
pnpm install
# or
npm install
```

### Step 2: Setup Database

Create a PostgreSQL database:

```sql
CREATE DATABASE cms_lms_db;
```

### Step 3: Environment Variables

Create `.env` file in the root:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/cms_lms_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRY="24h"
JWT_REFRESH_EXPIRY="7d"

# Server
PORT=3000
NODE_ENV="development"

# CORS
CORS_ORIGIN="http://localhost:8080"

# Frontend API URL (.env for frontend)
VITE_API_URL="http://localhost:8080/api"
```

### Step 4: Setup Prisma

```bash
# Generate Prisma client
pnpm prisma generate

# Create/migrate database
pnpm prisma migrate dev --name init

# Seed database with demo data (optional)
pnpm prisma db seed
```

### Step 5: Run Development Server

```bash
# Start both frontend and backend
pnpm dev
```

The application will be available at:
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:8080/api
- **Socket.io**: ws://localhost:8080 (real-time)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh-token` - Refresh access token

### Tenants (Super Admin)
- `GET /api/tenants` - List all colleges
- `POST /api/tenants` - Create new college
- `GET /api/tenants/:tenantId` - Get college details
- `PUT /api/tenants/:tenantId` - Update college
- `DELETE /api/tenants/:tenantId` - Delete college

### Users (College Admin)
- `GET /api/students` - List students
- `POST /api/students` - Create student
- `GET /api/teachers` - List teachers
- `POST /api/teachers` - Create teacher

### Academic
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `GET /api/courses` - List courses
- `POST /api/courses` - Create course
- `GET /api/subjects` - List subjects
- `POST /api/subjects` - Create subject
- `GET /api/academic-years` - List academic years
- `POST /api/academic-years` - Create academic year
- `GET /api/batches` - List batches
- `POST /api/batches` - Create batch
- `GET /api/sections` - List sections
- `POST /api/sections` - Create section

## Demo Credentials

The system includes demo credentials for testing:

| Role | Email | Password | Role ID |
|------|-------|----------|---------|
| Super Admin | admin@example.com | password123 | SUPER_ADMIN |
| College Admin | college@example.com | password123 | COLLEGE_ADMIN |
| Teacher | teacher@example.com | password123 | TEACHER |
| Student | student@example.com | password123 | STUDENT |

> **Note**: Change these credentials immediately in production!

## Build & Deployment

### Production Build

```bash
# Build both frontend and backend
pnpm build

# Build only frontend
pnpm build:client

# Build only backend
pnpm build:server
```

### Run Production Server

```bash
# Start production server
pnpm start
```

## Real-Time Features (Socket.io)

The system uses Socket.io for real-time features:

### Chat Events
```typescript
// Send message
socket.emit('send-message', {
  tenantId: string,
  senderId: string,
  receiverId: string,
  message: string
});

// Receive message
socket.on('receive-message', (data) => {
  // Handle incoming message
});
```

### Notifications
```typescript
// Send notification
socket.emit('send-notification', {
  tenantId: string,
  userId: string,
  message: string,
  type: 'ASSIGNMENT' | 'EXAM' | 'ANNOUNCEMENT' | 'ATTENDANCE' | 'FEE'
});

// Receive notification
socket.on('receive-notification', (data) => {
  // Handle notification
});
```

### Typing Indicators
```typescript
// User typing
socket.emit('typing', {
  tenantId: string,
  senderId: string,
  receiverId: string
});

// User stopped typing
socket.emit('stop-typing', {
  tenantId: string,
  senderId: string,
  receiverId: string
});
```

## Database Schema

### Key Tables

1. **Tenants** - College/Organization
2. **Users** - All users with roles
3. **Departments** - Academic departments
4. **Teachers** - Teacher profiles
5. **Students** - Student profiles
6. **Courses** - Course information
7. **Subjects** - Subject details
8. **Academic Years** - Academic year configuration
9. **Batches** - Class batches
10. **Sections** - Class sections
11. **Attendance** - Attendance records
12. **Assignments** - Assignment details
13. **Submissions** - Student submissions
14. **Exams** - Exam information
15. **Exam Questions** - Question bank
16. **Exam Results** - Student exam scores
17. **Timetables** - Class schedules
18. **Fees** - Fee information
19. **Chat Messages** - Real-time messages
20. **Notifications** - System notifications
21. **Study Materials** - Course materials
22. **Announcements** - System announcements

## Testing

### Run Tests
```bash
pnpm test
```

### TypeScript Check
```bash
pnpm typecheck
```

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run tests
pnpm test

# Type checking
pnpm typecheck

# Format code
pnpm format.fix
```

## API Documentation

Full Postman collection available in `/docs/postman-collection.json`

To import in Postman:
1. Open Postman
2. Click "Import"
3. Choose the Postman collection file
4. Update environment variables
5. Start testing APIs

## Multi-Tenancy Architecture

The system implements **column-based multi-tenancy** where:
- Each table has a `tenantId` column
- Data is isolated at the database level
- JWT tokens include tenant information
- Middleware enforces tenant boundaries
- Queries automatically filter by tenant

### Tenant Isolation
```typescript
// Middleware ensures data isolation
const result = await prisma.student.findMany({
  where: {
    tenantId: req.tenantId,  // Automatic filtering
    // ... other filters
  }
});
```

## Security Best Practices

✅ **Implemented**:
- JWT token-based authentication
- Bcrypt password hashing (10 salt rounds)
- CORS configuration
- Role-based access control
- Multi-tenant data isolation
- Input validation with Zod
- Secure password reset
- Token refresh mechanism

⚠️ **Recommendations for Production**:
- Use HTTPS/TLS
- Enable HTTPS-only cookies
- Set strong JWT secrets (min 32 characters)
- Use environment variables for secrets
- Implement rate limiting
- Add request logging
- Enable database backups
- Use CDN for static assets
- Implement API rate limiting
- Add security headers
- Regular security audits

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify credentials

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
- Kill process on port: `lsof -ti:3000 | xargs kill -9`
- Or change PORT in .env

### Module Not Found
```
Error: Cannot find module '@shared/api'
```
- Run `pnpm install`
- Check path aliases in `tsconfig.json`

## Support & Contribution

For issues and contributions, please:
1. Check existing issues
2. Create detailed bug reports
3. Follow code style conventions
4. Write tests for new features
5. Update documentation

## License

MIT License - Feel free to use in production!

## Version

**v1.0.0** - Initial Release

---

**Built with ❤️ for educational institutions**
