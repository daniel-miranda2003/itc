import { Request, Response, NextFunction } from "express";
import { db } from "@/config/db";

export const securityAuditMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json.bind(res);

  res.json = (body: any) => {
    const statusCode = res.statusCode;

    if (req.path.includes("/auth/iniciar-sesion") && statusCode !== 200) {
      logSecurityEvent({
        tipo: "LOGIN_FALLIDO",
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        correo: (req.body as any)?.correo,
        usuarioId: (req as any).user?.id,
        ruta: req.originalUrl,
        statusCode,
      });
    }

    if (statusCode === 403) {
      logSecurityEvent({
        tipo: "ACCESO_DENEGADO",
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        usuarioId: (req as any).user?.id,
        ruta: req.originalUrl,
        statusCode,
      });
    }

    return originalJson(body);
  };

  next();
};

async function logSecurityEvent(data: {
  tipo: string;
  ip?: string;
  userAgent?: string;
  correo?: string;
  usuarioId?: string;
  ruta?: string;
  statusCode?: number;
}) {
  try {
    await db.eventos_auditoria.create({
      data: {
        usuarioId: data.usuarioId ?? null,
        metodo: data.tipo,
        ruta: data.ruta ?? "/",
        accion: data.tipo,
        ip: data.ip ?? null,
        agenteUsuario: data.userAgent ?? null,
        carga: data.correo ? { correo: data.correo } : undefined,
        actualizadoEn: new Date(),
      },
    });
  } catch (error) {
    console.error("[SecurityAudit] Error:", error);
  }
}
