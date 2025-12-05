import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes";
import { registerAuthRoutes } from "./routes/auth";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
// Session configuration - set up in async function

app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// Ensure all API responses are JSON
app.use("/api", (req, res, next) => {
  // Override res.json to ensure it's always called
  const originalJson = res.json;
  res.json = function(body) {
    res.setHeader("Content-Type", "application/json");
    return originalJson.call(this, body);
  };
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Session configuration
  const sessionSecret = process.env.SESSION_SECRET || "dev-secret-change-in-production-min-32-chars-please-change";
  const sessionConfig: session.SessionOptions = {
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "lax",
    },
  };

  // Use memory store for development, PostgreSQL store for production
  if (process.env.DATABASE_URL && process.env.NODE_ENV === "production") {
    // PostgreSQL session store (will be set up when DATABASE_URL is available)
    app.use(session(sessionConfig));
  } else {
    // Memory store for development
    const MemoryStore = (await import("memorystore")).default(session);
    app.use(session({
      ...sessionConfig,
      store: new MemoryStore({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
    }));
  }

  const inlineFrontend = process.env.INLINE_VITE !== "false";
  
  // Register authentication routes
  registerAuthRoutes(app);
  
  // Register application routes
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    log(`Error ${status}: ${message}`, "error");
    if (err.stack && app.get("env") === "development") {
      log(err.stack, "error");
    }

    res.status(status).json({ message });
    
    // Don't throw in production to prevent server crash
    if (app.get("env") === "development") {
      throw err;
    }
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development" && inlineFrontend) {
    await setupVite(app, server);
  } else if (app.get("env") !== "development") {
    serveStatic(app);
  } else {
    log("running without embedded frontend (INLINE_VITE=false)", "server");
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  // On Windows, use 127.0.0.1 instead of 0.0.0.0 to avoid ENOTSUP errors
  const host = process.env.HOST || (process.platform === "win32" ? "127.0.0.1" : "0.0.0.0");
  const listenOptions: Record<string, unknown> = { port };

  // reusePort is not supported on Windows; only enable when explicitly allowed.
  if (process.platform !== "win32") {
    listenOptions.reusePort = true;
    listenOptions.host = host;
  }

  // Add error handling for server
  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      log(`Port ${port} is already in use. Please stop the other process or use a different port.`, "error");
      process.exit(1);
    } else if (err.code === "ENOTSUP") {
      log(`Socket operation not supported. Trying with 127.0.0.1 instead of ${host}`, "error");
      // Try with localhost if 0.0.0.0 fails
      if (host === "0.0.0.0") {
        server.listen(port, "127.0.0.1", () => {
          log(`serving on http://127.0.0.1:${port}`);
        });
        return;
      }
    }
    log(`Server error: ${err.message}`, "error");
    throw err;
  });

  server.listen(port, host, () => {
    log(`serving on http://${host}:${port}`);
  });
})();
