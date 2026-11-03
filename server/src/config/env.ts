import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("3000"),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z
    .string()
    .min(64, "JWT_SECRET debe tener al menos 64 caracteres"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(64, "JWT_REFRESH_SECRET debe tener al menos 64 caracteres"),
  TEMP_TOKEN_SECRET: z
    .string()
    .min(64, "TEMP_TOKEN_SECRET debe tener al menos 64 caracteres")
    .default(
      "DEFAULT_UNSAFE_TEMP_TOKEN_SECRET_PLEASE_CHANGE_ME_1234567890abcdef1234567890abcdef12345678",
    ),
  JWT_EXPIRES_IN: z.string().default("4h"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  TOTP_ISSUER: z.string().default("ITC"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().default(12),
  FRONTEND_URL: z.string().url(),
  COOKIE_SECURE: z.coerce
    .boolean()
    .default(false)
    .refine((val) => process.env.NODE_ENV !== "production" || val === true, {
      message: "COOKIE_SECURE debe ser true en producción",
    }),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
  COOKIE_MAX_AGE: z.coerce.number().default(14400000),
  TIMEZONE: z.string(),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  SMTP_HOST: z.string(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string(),
  SMTP_PASS: z.string(),
  SMTP_FROM: z.string().email(),
  APP_NAME: z.string().default("Instituto Técnico Columbia"),
  BACKUP_DIR: z.string().default("./backups"),
  BACKUP_RETENTION_DAYS: z.coerce.number().default(30),
  RABBITMQ_URL: z.string().default("amqp://guest:guest@localhost:5672"),
  RABBITMQ_QUEUE: z.string().default("predicciones.actualizadas"),
  IFOREST_URL: z.string().default("http://localhost:8000"),
  FIREBASE_SERVICE_ACCOUNT: z.string().optional(),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("Variables de entorno inválidas:", _env.error.format());
  throw new Error("Variables de entorno inválidas");
}

export const env = _env.data;
