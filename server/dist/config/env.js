import { z } from "zod";
import dotenv from "dotenv";
dotenv.config();
const envSchema = z.object({
    PORT: z.string().default("3000"),
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string().min(10),
    JWT_REFRESH_SECRET: z.string().min(10),
    JWT_EXPIRES_IN: z.string().default("4h"),
    JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
    TOTP_ISSUER: z.string().default("ITC"),
    BCRYPT_SALT_ROUNDS: z.coerce.number().default(10),
    FRONTEND_URL: z.string().url(),
    COOKIE_SECURE: z.coerce.boolean().default(false),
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
});
const _env = envSchema.safeParse(process.env);
if (!_env.success) {
    console.error("Variables de entorno inválidas:", _env.error.format());
    throw new Error("Variables de entorno inválidas");
}
export const env = _env.data;
