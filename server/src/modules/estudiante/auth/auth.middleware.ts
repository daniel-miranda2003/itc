import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env";
import { unauthorized } from "@/utils/response";

export const authenticateEstudiante = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    unauthorized(res, "No autorizado");
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as any;
    if (!decoded || !decoded.id || decoded.tipo !== "estudiante") {
      unauthorized(res, "Token inválido");
      return;
    }
    (req as any).estudianteId = decoded.id;
    next();
  } catch {
    unauthorized(res, "Token inválido o expirado");
  }
};
