import "dotenv/config";
import cors from "cors";
import express from "express";
import { adapt, type WebHandler } from "./lib/adapt.js";
import { requireAdmin } from "./middleware/require-admin.js";

import * as adminDashboard from "./routes/admin-dashboard.js";
import * as adminMe from "./routes/admin-me.js";
import * as adminProperties from "./routes/admin-properties.js";
import * as dbTest from "./routes/db-test.js";
import * as enquiries from "./routes/enquiries.js";
import * as enquiryFollowUps from "./routes/enquiry-followups.js";
import * as properties from "./routes/properties.js";
import type { RequestHandler } from "express";

const app = express();

// ---- CORS: allow only your frontend(s). Comma-separated list in FRONTEND_URL.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // no Origin header = curl / server-to-server / health checks
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })
);

// Raw body so route handlers can call `await request.json()` exactly as before.
app.use(express.raw({ type: () => true, limit: "10mb" }));

type Methods = Partial<Record<"GET" | "POST" | "PATCH" | "DELETE", WebHandler>>;
type HttpMethod = keyof Methods;

function mount(
  path: string,
  mod: Methods,
  protectedMethods: HttpMethod[] = [],
  methodMiddleware: Partial<Record<HttpMethod, RequestHandler>> = {}
) {
  const handlers = (method: HttpMethod, handler: WebHandler) =>
    protectedMethods.includes(method)
      ? [requireAdmin, adapt(handler)]
      : methodMiddleware[method]
        ? [methodMiddleware[method], adapt(handler)]
        : [adapt(handler)];

  if (mod.GET) app.get(path, ...handlers("GET", mod.GET));
  if (mod.POST) app.post(path, ...handlers("POST", mod.POST));
  if (mod.PATCH) app.patch(path, ...handlers("PATCH", mod.PATCH));
  if (mod.DELETE) app.delete(path, ...handlers("DELETE", mod.DELETE));
}

const enquiryRequests = new Map<string, { count: number; resetAt: number }>();
const enquiryRateLimit: RequestHandler = (request, response, next) => {
  const now = Date.now();
  const key = request.ip || request.socket.remoteAddress || "unknown";
  let limit = enquiryRequests.get(key);

  if (!limit || now >= limit.resetAt) {
    limit = { count: 0, resetAt: now + 15 * 60 * 1000 };
    enquiryRequests.set(key, limit);
  }

  limit.count += 1;
  if (limit.count > 5) {
    response.status(429).json({
      success: false,
      message: "Too many enquiries from this connection. Please try again in 15 minutes.",
    });
    return;
  }

  if (enquiryRequests.size > 1000) {
    for (const [ip, entry] of enquiryRequests) {
      if (now >= entry.resetAt) enquiryRequests.delete(ip);
    }
  }

  next();
};

app.get("/", (_req, res) => {
  res.json({ success: true, service: "houseziffy-backend" });
});
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

mount("/api/admin-dashboard", adminDashboard, ["GET"]);
mount("/api/enquiries", enquiries, ["GET", "PATCH"], { POST: enquiryRateLimit });
mount("/api/enquiry-followups", enquiryFollowUps, ["GET", "POST"]);
mount("/api/admin/me", adminMe, ["GET"]);
mount("/api/admin/properties", adminProperties, ["GET"]);
mount("/api/db-test", dbTest, ["GET"]);
mount("/api/properties", properties, ["POST", "PATCH", "DELETE"]);

const port = Number(process.env.PORT) || 4000;
const missingEnvironmentVariables = ["FIREBASE_PROJECT_ID", "ADMIN_EMAILS"].filter(
  (name) => !process.env[name]?.trim()
);

if (missingEnvironmentVariables.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}`
  );
  process.exit(1);
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Houseziffy backend listening on port ${port}`);
});


