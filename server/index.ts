import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { authMiddleware, requireRole } from "./middleware/auth";
import { multiTenantMiddleware } from "./middleware/multiTenant";

// Import routes
import authRoutes from "./routes/auth";
import tenantRoutes from "./routes/tenants";
import userRoutes from "./routes/users";
import academicRoutes from "./routes/academic";
import { handleDemo } from "./routes/demo";
import { AuthenticatedRequest } from "./types";

const PORT = process.env.PORT || 3000;

// Flexible CORS configuration for development
const getCorsOrigin = () => {
  if (process.env.CORS_ORIGIN) {
    return process.env.CORS_ORIGIN;
  }

  if (process.env.FLY_APP_NAME) {
    return `https://${process.env.FLY_APP_NAME}.fly.dev`;
  }

  // Development: allow localhost on any port
  return /^http:\/\/localhost:\d+$/;
};

export function createServer() {
  const app = express();
  console.log('createServer: app created');

  // Development helper: ensure localhost origins are always allowed to avoid
  // CORS headaches during local development. This is only active when
  // NODE_ENV is not set to 'production'. The dedicated `cors` middleware
  // is still used and preferred, but this provides a safe fallback.
  if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
      const origin = req.headers.origin as string | undefined;
      console.log('dev-cors middleware running, origin=', origin);
      if (origin && /^http:\/\/localhost:\d+$/.test(origin)) {
        console.log('dev-cors: setting headers for origin', origin);
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
      }

      if (req.method === 'OPTIONS') {
        // Short-circuit preflight
        res.status(204).end();
        return;
      }

      next();
    });
  }
  // Middleware
  const corsOptions = {
    // Use a function to reliably handle RegExp and string origins and ensure
    // the Access-Control-Allow-Origin header is set to the incoming origin
    // when it matches our allowed list.
    origin: (incomingOrigin: string | undefined, callback: (err: any, allow?: boolean) => void) => {
      if (!incomingOrigin) {
        // No origin (same-origin request or curl), allow
        return callback(null, true);
      }

      const allowedOrigin = getCorsOrigin();
      // If configured origin is a string and matches exactly
      if (typeof allowedOrigin === 'string' && incomingOrigin === allowedOrigin) {
        return callback(null, true);
      }

      // If configured origin is a RegExp, test it
      if (allowedOrigin instanceof RegExp && allowedOrigin.test(incomingOrigin)) {
        return callback(null, true);
      }

      // Fallback: if no special config, allow localhost origins
      if (/^http:\/\/localhost:\d+$/.test(incomingOrigin)) {
        return callback(null, true);
      }

      // Otherwise, disallow
      return callback(null, false);
    },
    credentials: true,
    optionsSuccessStatus: 200,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  } as const;

  app.use(cors(corsOptions));
  console.log('createServer: cors applied');

  // Note: do not explicitly register app.options("*") with the cors middleware
  // because some environments may interpret the wildcard path differently.
  // The `cors` middleware applied via `app.use` will still handle preflight.
  app.use(express.json({ limit: "50mb" }));
  console.log('createServer: json parser applied');
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));
  console.log('createServer: urlencoded parser applied');

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date() });
  });
  console.log('createServer: health route registered');

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Public routes (no auth required)
  try {
    app.use("/api/auth", authRoutes);
  } catch (err) {
    console.error('Error registering /api/auth route:', err);
    throw err;
  }

  // Protected routes (auth required)
  try {
    app.use("/api/tenants", authMiddleware, multiTenantMiddleware, tenantRoutes);
  } catch (err) {
    console.error('Error registering /api/tenants route:', err);
    throw err;
  }

  try {
    app.use("/api", authMiddleware, multiTenantMiddleware, userRoutes);
  } catch (err) {
    console.error('Error registering /api user routes:', err);
    throw err;
  }

  try {
    app.use("/api", authMiddleware, multiTenantMiddleware, academicRoutes);
  } catch (err) {
    console.error('Error registering /api academic routes:', err);
    throw err;
  }

  // Error handling middleware
  app.use(
    (
      err: any,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error("Error:", err);
      res.status(500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  );

  return app;
}

// Socket.io Real-time Setup
export function createServerWithSocket() {
  const app = createServer();
  const httpServer = createHttpServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: getCorsOrigin(),
      credentials: true,
    },
  });

  // Socket.io middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication error"));
    }
    // Token verification would happen here
    next();
  });

  // Socket.io event handlers
  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join tenant-specific room
    socket.on("join-tenant", (tenantId: string) => {
      socket.join(`tenant-${tenantId}`);
      console.log(`User ${socket.id} joined tenant ${tenantId}`);
    });

    // Join personal room for notifications
    socket.on("join-user", (userId: string) => {
      socket.join(`user-${userId}`);
      console.log(`User ${socket.id} joined personal room ${userId}`);
    });

    // Chat events
    socket.on("send-message", (data: any) => {
      const { tenantId, senderId, receiverId, message } = data;
      // Broadcast to both sender and receiver
      io.to(`user-${receiverId}`).emit("receive-message", {
        senderId,
        message,
        timestamp: new Date(),
      });
    });

    // Notification events
    socket.on("send-notification", (data: any) => {
      const { tenantId, userId, message, type } = data;
      io.to(`user-${userId}`).emit("receive-notification", {
        message,
        type,
        timestamp: new Date(),
      });
    });

    // Typing indicator
    socket.on("typing", (data: any) => {
      const { tenantId, senderId, receiverId } = data;
      io.to(`user-${receiverId}`).emit("user-typing", { senderId });
    });

    socket.on("stop-typing", (data: any) => {
      const { tenantId, senderId, receiverId } = data;
      io.to(`user-${receiverId}`).emit("user-stopped-typing", { senderId });
    });

    // Online status
    socket.on("user-online", (data: any) => {
      const { tenantId, userId } = data;
      io.to(`tenant-${tenantId}`).emit("user-status-changed", {
        userId,
        status: "online",
      });
    });

    socket.on("user-offline", (data: any) => {
      const { tenantId, userId } = data;
      io.to(`tenant-${tenantId}`).emit("user-status-changed", {
        userId,
        status: "offline",
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  return { app, httpServer, io };
}

// Start server if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  const { httpServer } = createServerWithSocket();
  httpServer.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
