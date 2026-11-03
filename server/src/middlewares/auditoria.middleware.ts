import { Request, Response, NextFunction } from "express";
import { db } from "@/config/db";

const RUTAS_EXCLUIDAS = ["/api/health"];

const CAMPOS_SENSIBLES = new Set([
  "contrasena",
  "password",
  "token",
  "secreto",
  "contrasenaActual",
  "contrasenaNueva",
  "codigo",
  "tokenTemporal",
  "codigoHash",
  "secret",
  "apiKey",
  "refreshToken",
]);

function sanitizarCarga(body: Record<string, any>): Record<string, any> {
  if (!body || typeof body !== "object") return body;
  const sanitizada: Record<string, any> = {};
  for (const [key, value] of Object.entries(body)) {
    if (CAMPOS_SENSIBLES.has(key)) {
      sanitizada[key] = "[FILTRADO]";
    } else if (typeof value === "object" && value !== null) {
      sanitizada[key] = sanitizarCarga(value);
    } else {
      sanitizada[key] = value;
    }
  }
  return sanitizada;
}

export const auditoriaMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.method === "GET") return next();
  if (RUTAS_EXCLUIDAS.includes(req.originalUrl?.split("?")[0] ?? req.url)) return next();

  res.once("finish", async () => {
    if (res.statusCode >= 400) return;

    try {
      const user = (req as any).user;
      const usuarioId = (res.locals as any).auditoriaUsuarioId ?? user?.id ?? null;
      const accion = `${req.method}_${req.originalUrl?.split("/").filter(Boolean).pop()?.toUpperCase() || "REQUEST"}`;

      await db.eventos_auditoria.create({
        data: {
          usuarioId,
          metodo: req.method,
          ruta: req.originalUrl?.split("?")[0] ?? req.url,
          accion,
          ip: req.ip || req.socket.remoteAddress,
          agenteUsuario: req.headers["user-agent"],
          carga: ["POST", "PUT", "PATCH"].includes(req.method) ? sanitizarCarga(req.body) : undefined,
          actualizadoEn: new Date(),
        },
      });
    } catch (error) {
      console.error("[AuditoriaMiddleware] Error registrando evento de auditoría:", error);
    }
  });

  next();
};
