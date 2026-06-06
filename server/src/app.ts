import express, { Request } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import passport from "passport";
import cookieParser from "cookie-parser";
import path from "path";
import { errorMiddleware } from "@/middlewares/error.middleware";
import { env } from "@/config/env";
import "@/config/passport";
import router from "@/routes/index";

const app = express();

app.set("etag", false);

morgan.token("clean-url", (req: Request) => {
  return req.originalUrl?.split("?")[0] ?? req.url;
});

const cleanLogFormat = ":method :clean-url :status :response-time ms - :res[content-length]";

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan(cleanLogFormat));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.use("/storage", (req, res, next) => {
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
}, express.static(path.join(process.cwd(), "storage")));
app.use("/api", router);
app.use(errorMiddleware);

export default app;
