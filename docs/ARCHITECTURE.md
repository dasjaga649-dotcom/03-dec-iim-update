# EduHub Architecture Documentation

## System Overview

EduHub is a production-ready College Management System + Learning Management System with a modern full-stack architecture featuring:

- **Multi-tenant architecture** - Support for multiple colleges in one system
- **Role-based access control** - Different dashboards for different user types
- **Real-time capabilities** - Socket.io for chat and notifications
- **Secure authentication** - JWT tokens with refresh mechanism
- **RESTful API** - Clean and scalable backend
- **Responsive UI** - Works on desktop and mobile

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Browser)                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  React SPA - Role-based Dashboards                    │  │
│  │  ├─ Login Page (Public)                              │  │
│  │  ├─ Super Admin Dashboard                            │  │
│  │  ├─ College Admin Dashboard                          │  │
│  │  ├─ Teacher Dashboard                                │  │
│  │  └─ Student Dashboard                                │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  API Client + Socket.io Client                        │  │
│  │  ├─ Fetch API with JWT Auth                          │  │
│  │  └─ WebSocket Connection for Real-time              │  │
│  └───────────────────────────────────────────────────────┘  │
└────────┬──────────────────────────────────────────────┬─────┘
         │                                              │
         │ HTTP/REST                           WebSocket
         │                                              │
┌────────▼──────────────────────────────────────────────▼─────┐
│                  SERVER (Express.js)                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Route Handlers & Controllers                          │ │
│  │  ├─ /api/auth - Authentication                        │ │
│  │  ├─ /api/tenants - Tenant Management                  │ │
│  │  ├─ /api/users - User Management                      │ │
│  │  ├─ /api/departments - Academic Management           │ │
│  │  ├─ /api/courses - Course Management                 │ │
│  │  └─ /api/... - Other endpoints                        │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Middleware Stack                                      │ │
│  │  ├─ CORS Handler                                      │ │
│  │  ├─ Body Parser (JSON)                                │ │
│  │  ├─ Authentication Middleware (JWT)                   │ │
│  │  ├─ Multi-tenant Middleware (Tenant Isolation)        │ │
│  │  └─ Error Handler                                     │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Business Logic Services                               │ │
│  │  ├─ AuthService (Login, Register)                     │ │
│  │  ├─ TenantService (College Management)                │ │
│  │  ├─ UserService (Student/Teacher CRUD)                │ │
│  │  ├─ AcademicService (Departments, Courses, etc)       │ │
│  │  └─ More Services...                                  │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Socket.io Server                                      │ │
│  │  ├─ Real-time Chat                                    │ │
│  │  ├─ Live Notifications                                │ │
│  │  ├─ Typing Indicators                                 │ │
│  │  └─ User Status                                       │ │
│  └────────────────────────────────────────────────────────┘ │
└────────┬──────────────────────────────────────────────┬─────┘
         │                                              │
         │ SQL Queries                        SQL Queries
         │                                              │
┌────────▼──────────────────────────────────────────────▼─────┐
│               DATABASE (PostgreSQL)                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Multi-tenant Schema                                   │ │
│  │  ├─ Tenants (Companies/Colleges)                       │ │
│  │  ├─ Users (All users - Super Admin to Student)        │ │
│  │  ├─ Academic (Departments, Courses, Subjects)         │ │
│  │  ├─ People (Teachers, Students)                       │ │
│  │  ├─ Management (Batches, Sections, Timetables)        │ │
│  │  ├─ Academics (Assignments, Exams, Results)           │ │
│  │  ├─ Operations (Attendance, Fees)                     │ │
│  │  └─ Messaging (Chat, Notifications)                   │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

## Multi-Tenancy Model

EduHub uses **column-based multi-tenancy**:

### How It Works

```
┌─────────────────────────────────────────┐
│         Database (Single)               │
├─────────────────────────────────────────┤
│  Tenant 1: College A                    │
│  ├─ 500 Students                        │
│  ├─ 50 Teachers                         │
│  └─ 10 Departments                      │
├─────────────────────────────────────────┤
│  Tenant 2: College B                    │
│  ├─ 300 Students                        │
│  ├─ 30 Teachers                         │
│  └─ 8 Departments                       │
├─────────────────────────────────────────┤
│  Tenant N: College N                    │
│  └─ ...                                 │
└─────────────────────────────────────────┘
```

### Implementation

Every table has a `tenantId` column:

```sql
SELECT * FROM students WHERE tenantId = 'tenant-123';
```

This ensures:
- **Data Isolation**: Queries automatically filter by tenant
- **Scalability**: All data in one database
- **Cost Effective**: Single database infrastructure
- **Simple**: Easy to manage and backup

### Middleware Enforcement

```typescript
// Middleware automatically isolates data
async function getStudents(req) {
  // req.tenantId is set by middleware
  const students = await prisma.student.findMany({
    where: { tenantId: req.tenantId }  // Automatic filtering
  });
}
```

## Authentication Flow

```
┌────────────────┐
│  User Login    │
└────────┬───────┘
         │ Email + Password
         ▼
┌────────────────────────────┐
│  AuthService.login()       │
│  ├─ Find user by email    │
│  ├─ Verify password       │
│  └─ Generate tokens       │
└────────┬───────────────────┘
         │ {user, accessToken, refreshToken}
         ▼
┌────────────────────────────┐
│  Store in localStorage    │
│  ├─ accessToken           │
│  ├─ refreshToken          │
│  └─ User data             │
└────────┬───────────────────┘
         │ Token in Headers
         ▼
┌────────────────────────────┐
│  API Requests              │
│  Header: Authorization:    │
│  Bearer {accessToken}      │
└────────┬───────────────────┘
         │ Validate Token
         ▼
┌────────────────────────────┐
│  authMiddleware            │
│  ├─ Extract token          │
│  ├─ Verify signature       │
│  └─ Check expiry           │
└────────┬───────────────────┘
         │ Token Valid?
         ├─ Yes: Continue
         └─ No: 401 Unauthorized
```

## Role-Based Access Control (RBAC)

```
┌──────────────────────────────────────────┐
│  SUPER_ADMIN                             │
│  ├─ Manage Colleges (Tenants)            │
│  ├─ View System Analytics                │
│  ├─ Access all data across tenants       │
│  └─ System Administration                │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  COLLEGE_ADMIN (Per College)             │
│  ├─ Manage Departments                   │
│  ├─ Create/Edit Teachers & Students      │
│  ├─ Setup Academic Year/Batches          │
│  ├─ Manage Courses & Timetables          │
│  ├─ View College Analytics               │
│  └─ Manage Fees & Announcements          │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  TEACHER (Per College)                   │
│  ├─ View Assigned Classes                │
│  ├─ Create/Grade Assignments             │
│  ├─ Mark Attendance                      │
│  ├─ Create/View Exams                    │
│  ├─ Chat with Students                   │
│  └─ Upload Study Materials               │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  STUDENT (Per College)                   │
│  ├─ View Enrolled Classes                │
│  ├─ Submit Assignments                   │
│  ├─ View Attendance                      │
│  ├─ Take Exams                           │
│  ├─ View Grades/Results                  │
│  ├─ Chat with Teachers                   │
│  └─ Access Study Materials               │
└──────────────────────────────────────────┘
```

## Database Schema Overview

### User Management Tables
- **Users** - All users with role-based access
- **Roles** - Role definitions (for future use)
- **CollegeAdmin** - College admin mappings

### Academic Structure
- **Tenants** - College/Organization information
- **Departments** - Academic departments
- **AcademicYears** - Academic year configuration
- **Batches** - Class batches per year
- **Sections** - Class sections per batch

### People Management
- **Teachers** - Teacher profiles linked to users
- **Students** - Student profiles linked to users

### Academic Content
- **Courses** - Courses per department
- **Subjects** - Subjects in courses
- **StudyMaterials** - Course materials (PDFs, videos)

### Academic Activities
- **Assignments** - Assignments from teachers
- **Submissions** - Student submissions for assignments
- **Attendance** - Daily attendance records
- **Exams** - Exam details
- **ExamQuestions** - Question bank for exams
- **ExamResults** - Student exam scores

### Operations
- **Timetables** - Class schedules
- **Fees** - Student fee records

### Communication
- **ChatMessages** - Real-time messages
- **Notifications** - System notifications
- **Announcements** - College announcements

## API Design

### RESTful Conventions

```
Users
  POST   /api/students                Create student
  GET    /api/students                List students
  GET    /api/students/:id            Get student details
  PUT    /api/students/:id            Update student (future)
  DELETE /api/students/:id            Delete student (future)

Departments
  POST   /api/departments             Create department
  GET    /api/departments             List departments
  GET    /api/departments/:id         Get department details
  PUT    /api/departments/:id         Update department (future)
  DELETE /api/departments/:id         Delete department (future)

... Similar patterns for other resources
```

### Response Format

```typescript
// Success Response
{
  "success": true,
  "message": "Resource created successfully",
  "data": { /* resource data */ },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}

// Error Response
{
  "success": false,
  "message": "Error description"
}
```

## Real-Time Architecture

### Socket.io Events

```
┌─────────────────────────────────────┐
│  Client (Socket.io)                 │
├─────────────────────────────────────┤
│  ┌─────────────────────────────────┐│
│  │ join-tenant(tenantId)            ││
│  │ join-user(userId)                ││
│  │ send-message(data)               ││
│  │ send-notification(data)          ││
│  │ typing(data)                     ││
│  │ stop-typing(data)                ││
│  │ user-online(data)                ││
│  │ user-offline(data)               ││
│  └─────────────────────────────────┘│
│            │                         │
│            │ WebSocket               │
│            ▼                         │
├─────────────────────────────────────┤
│  ┌─────────────────────────────────┐│
│  │ receive-message                  ││
│  │ receive-notification             ││
│  │ user-typing                      ││
│  │ user-stopped-typing              ││
│  │ user-status-changed              ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
         │
         │ WebSocket
         ▼
┌─────────────────────────────────────┐
│  Server (Socket.io)                 │
├─────────────────────────────────────┤
│  ┌─ Namespace: /                   │
│  │  └─ Room: tenant-{tenantId}     │
│  │  └─ Room: user-{userId}         │
│  │                                 │
│  ├─ Event Handlers                 │
│  │  ├─ connection                  │
│  │  ├─ join-tenant                 │
│  │  ├─ send-message                │
│  │  └─ disconnect                  │
│  └─ Broadcasting                   │
│     ├─ to(room).emit()             │
│     └─ broadcast()                 │
└─────────────────────────────────────┘
```

## Frontend Structure

```
client/
├── components/
│   ├── ui/                    # Shadcn UI components
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── DashboardLayout.tsx   # Dashboard wrapper
│   └── ProtectedRoute.tsx    # Route protection
│
├── hooks/
│   ├── useAuth.tsx           # Authentication context
│   ├── useMobile.tsx         # Responsive helper
│   └── useToast.ts           # Toast notifications
│
├── lib/
│   ├── api.ts                # API client
│   └── utils.ts              # Utility functions
│
├── pages/
│   ├── Login.tsx             # Login page
│   ├── Dashboard.tsx         # Main dashboard (role-aware)
│   ├── Departments.tsx       # Departments page
│   ├── Students.tsx          # Students page
│   ├── Unauthorized.tsx      # 403 page
│   └── NotFound.tsx          # 404 page
│
└── App.tsx                   # Main router
```

## Backend Structure

```
server/
├── middleware/
│   ├── auth.ts               # JWT verification
│   └── multiTenant.ts        # Tenant isolation
│
├── routes/
│   ├── auth.ts               # Authentication endpoints
│   ├── tenants.ts            # Tenant management
│   ├── users.ts              # User management
│   ├── academic.ts           # Academic management
│   └── demo.ts               # Demo endpoints
│
├── services/
│   ├── authService.ts        # Auth logic
│   ├── tenantService.ts      # Tenant operations
│   ├── userService.ts        # User operations
│   └── academicService.ts    # Academic operations
│
├── utils/
│   ├── jwt.ts                # JWT utilities
│   └── password.ts           # Password hashing
│
├── types/
│   └── index.ts              # TypeScript interfaces
│
└── index.ts                  # Server setup & Socket.io
```

## Data Flow Example: Creating a Student

```
┌─────────────────┐
│  UI: Add Student│
└────────┬────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Form Submission (Student Details)   │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  API: POST /api/students             │
│  + Headers: {Authorization: Bearer}  │
└────────┬─────────────────────────────┘
         │ HTTP Request + JWT Token
         │
         ▼
┌──────────────────────────────────────┐
│  authMiddleware                      │
│  ├─ Extract & verify JWT             │
│  ├─ Decode user info                 │
│  └─ Attach to req.user               │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  multiTenantMiddleware               │
│  ├─ Get tenantId from JWT            │
│  └─ Attach to req.tenantId           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Route Handler: POST /students       │
│  ├─ Validate input                   │
│  └─ Call userService.createStudent() │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  UserService.createStudent()         │
│  ├─ Hash password (bcrypt)           │
│  ├─ Create user record               │
│  └─ Create student record            │
└────────┬─────────────────────────────┘
         │ Prisma Client (SQL Queries)
         │
         ▼
┌──────────────────────────────────────┐
│  PostgreSQL Database                 │
│  ├─ INSERT INTO users (...)          │
│  ├─ INSERT INTO students (...)       │
│  └─ Return created records           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Response to Client                  │
│  {                                   │
│    success: true,                    │
│    data: { user, student }           │
│  }                                   │
└────────┬─────────────────────────────┘
         │ JSON Response
         │
         ▼
┌──────────────────────────────────────┐
│  UI: Update Display                  │
│  ├─ Close modal                      │
│  ├─ Refresh students list            │
│  └─ Show success toast               │
└──────────────────────────────────────┘
```

## Security Architecture

```
┌────────────────────────────────────┐
│  Security Layers                   │
├────────────────────────────────────┤
│  1. HTTPS/TLS (Transport)         │
│     └─ Encrypt data in transit    │
│                                   │
│  2. CORS                          │
│     └─ Restrict cross-origin reqs │
│                                   │
│  3. Authentication (JWT)          │
│     ├─ Access tokens (24h expiry) │
│     └─ Refresh tokens (7d expiry) │
│                                   │
│  4. Authorization (RBAC)          │
│     └─ Role-based permissions     │
│                                   │
│  5. Data Encryption               │
│     ├─ Passwords (bcrypt)         │
│     └─ Sensitive fields (future)  │
│                                   │
│  6. Multi-tenancy Isolation       │
│     └─ Tenant-based data access   │
│                                   │
│  7. Input Validation              │
│     ├─ Zod schemas                │
│     └─ Type checking              │
│                                   │
│  8. Rate Limiting (future)        │
│     └─ Prevent abuse              │
└────────────────────────────────────┘
```

## Deployment Architecture (Example)

```
┌─────────────────────────────────┐
│  Client (Browser)               │
│  ├─ Built SPA files             │
│  └─ Hosted on CDN               │
└──────────────┬──────────────────┘
               │ HTTPS
               │
┌──────────────▼──────────────────┐
│  Load Balancer                  │
│  ├─ SSL Termination             │
│  └─ Route to app servers        │
└──────────────┬──────────────────┘
               │
     ┌─────────┴─────────┐
     │                   │
┌────▼──────┐   ┌────────▼───┐
│ App Server│   │ App Server │
│ Node+Exp  │   │ Node+Exp   │
└────┬──────┘   └────┬───────┘
     │               │
     └─────────┬─────┘
               │ Database Connections
               │
        ┌──────▼──────┐
        │ PostgreSQL  │
        │ (RDS/Neon)  │
        └─────────────┘
```

## Performance Optimization

### Frontend Optimization
- Code splitting with React lazy loading
- Image optimization
- CSS minification (Tailwind CSS)
- Gzip compression
- Browser caching
- Debounced API calls

### Backend Optimization
- Database indexing on frequently queried columns
- Query optimization
- Connection pooling (Prisma)
- Caching strategies (future)
- API rate limiting (future)
- Response pagination

### Real-time Optimization
- Socket.io namespaces for isolation
- Room-based broadcasting
- Lazy-loaded real-time features
- Message compression

---

This architecture provides:
- ✅ Scalability - Multi-tenant support
- ✅ Security - Multiple layers of protection
- ✅ Performance - Optimized queries and caching
- ✅ Maintainability - Clean separation of concerns
- ✅ Extensibility - Easy to add new features
