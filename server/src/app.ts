import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import passport from "passport";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "@/middlewares/error.middleware";
import { env } from "@/config/env";
import "@/config/passport";
import router from "@/routes/index";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use("/api", router);

app.use(errorMiddleware);

export default app;
