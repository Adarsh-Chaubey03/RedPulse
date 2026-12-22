import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import type { NextFunction, Request, Response } from "express";
import { authRoutes } from "./modules/auth/auth.routes";
import { userRoutes } from "./modules/user/user.routes";
import { bloodRequestRoutes } from "./modules/blood-request/blood-request.routes";
import { donorRoutes } from "./modules/donor/donor.routes";
import { inventoryRoutes } from "./modules/inventory/inventory.routes";
import { adminRoutes } from "./modules/admin/admin.routes";

const app = express();

// ─── CORS — must come before other middleware ─────────────────────────────────
// Allow credentials so the browser sends the httpOnly refresh-token cookie
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
  }),
);

// ─── Body + cookie parsing ────────────────────────────────────────────────────
app.use(express.json());
app.use(cookieParser());

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    success: true,
    message: "RedPulse API is running",
    database: dbStatus,
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
const router = express.Router();
authRoutes(router);
userRoutes(router);
bloodRequestRoutes(router);
donorRoutes(router);
inventoryRoutes(router);
adminRoutes(router);
app.use(router);

// ─── 404 + centralised error handler ──────────────────────────────────────────
// Unknown API paths answer JSON instead of Express's default HTML page, and
// unhandled middleware errors (e.g. the CORS origin rejection above) return a
// generic message — never a stack trace or driver internals.

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
    errors: ["The requested endpoint does not exist."],
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  if (res.headersSent) return;
  res.status(500).json({
    success: false,
    message: "Internal server error.",
    errors: ["An unexpected server error occurred."],
  });
});

export default app;
