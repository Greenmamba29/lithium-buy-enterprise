import { type Express, type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";

/**
 * Security middleware configuration
 * Implements enterprise-grade security headers and CORS
 */
export function setupSecurity(app: Express) {
  // Helmet.js - Security headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://fonts.googleapis.com",
          ],
          fontSrc: [
            "'self'",
            "https://fonts.gstatic.com",
            "data:",
          ],
          scriptSrc: [
            "'self'",
            process.env.NODE_ENV === "development" ? "'unsafe-eval'" : "",
          ].filter(Boolean),
          imgSrc: [
            "'self'",
            "data:",
            "https:",
            "blob:",
          ],
          connectSrc: [
            "'self'",
            process.env.SUPABASE_URL || "",
            "https://*.supabase.co",
            "https://api.openai.com",
            "https://generativelanguage.googleapis.com",
          ].filter(Boolean),
          frameSrc: [
            "'self'",
            "https://*.daily.co",
            "https://*.docusign.net",
          ],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow embedding for video calls
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
      },
      xFrameOptions: { action: "sameorigin" },
      xContentTypeOptions: true,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    })
  );

  // CORS configuration
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : process.env.NODE_ENV === "production"
      ? [] // Must be explicitly set in production
      : ["http://localhost:5000", "http://localhost:5173"];

  // Same-origin requests (the app loading its own crossorigin scripts and styles) are
  // always allowed. Previously, with CORS_ORIGIN unset in production, even those were
  // rejected with a server error, so the client rendered blank. Other origins must be
  // listed in CORS_ORIGIN; unlisted ones simply get no CORS headers.
  const isSameOrigin = (origin: string, host: string | undefined) => {
    try {
      return Boolean(host) && new URL(origin).host === host;
    } catch {
      return false;
    }
  };

  app.use((req, res, next) => {
    const origin = req.header("Origin");
    const allowed =
      !origin ||
      isSameOrigin(origin, req.headers.host) ||
      allowedOrigins.includes(origin) ||
      process.env.NODE_ENV === "development";
    return cors({
      origin: allowed,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "X-CSRF-Token",
      ],
      exposedHeaders: ["X-Request-ID"],
    })(req, res, next);
  });

  // Request size limits
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Limit JSON payload size to 10MB
    if (req.headers["content-type"]?.includes("application/json")) {
      const contentLength = parseInt(req.headers["content-length"] || "0", 10);
      if (contentLength > 10 * 1024 * 1024) {
        return res.status(413).json({ error: "Payload too large" });
      }
    }
    next();
  });
}




