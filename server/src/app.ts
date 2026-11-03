import express, { Request } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import passport from "passport";
import cookieParser from "cookie-parser";
import path from "path";
import { errorMiddleware } from "@/middlewares/error.middleware";
import { securityAuditMiddleware } from "@/middlewares/securityAudit.middleware";
import { auditoriaMiddleware } from "@/middlewares/auditoria.middleware";
import { env } from "@/config/env";
import "@/config/passport";
import router from "@/routes/index";

const app = express();

app.set("etag", false);

morgan.token("clean-url", (req: Request) => {
  return req.originalUrl?.split("?")[0] ?? req.url;
});

const cleanLogFormat =
  ":method :clean-url :status :response-time ms - :res[content-length]";

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed =
        env.NODE_ENV === "development"
          ? /^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$/.test(
              origin,
            )
          : origin === env.FRONTEND_URL;
      callback(null, allowed);
    },
    credentials: true,
  }),
);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'none'"],
        frameSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        ...(env.NODE_ENV === "production" && {
          upgradeInsecureRequests: [],
        }),
      },
    },
    hsts:
      env.NODE_ENV === "production"
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    crossOriginResourcePolicy: { policy: "same-origin" },
    crossOriginOpenerPolicy: { policy: "same-origin" },
    crossOriginEmbedderPolicy: false,
    frameguard: { action: "deny" },
    noSniff: true,
    xssFilter: true,
    hidePoweredBy: true,
    permittedCrossDomainPolicies: { permittedPolicies: "none" },
  }),
);
app.use(morgan(cleanLogFormat));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.get("/health", (_, res) =>
  res.status(200).json({ status: "ok", message: "Servidor corriendo!" }),
);
app.use(securityAuditMiddleware);
app.use(auditoriaMiddleware);
app.use(
  "/storage",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "inline");
    next();
  },
  express.static(path.join(process.cwd(), "storage")),
);
app.use("/api", router);
app.use(errorMiddleware);

export default app;
