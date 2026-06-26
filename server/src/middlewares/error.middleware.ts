import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { badRequest, notFound } from "@/utils/response";
import { env } from "@/config/env";

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error("[ERROR]", err.stack);

  if (err instanceof ZodError) {
    const formattedErrors = err.issues.map((e: any) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    badRequest(res, "Error de validación", formattedErrors);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      badRequest(res, "El registro ya existe");
      return;
    }
    if (err.code === "P2025") {
      notFound(res, "Registro no encontrado");
      return;
    }
    res.status(500).json({ success: false, message: "Error de base de datos" });
    return;
  }

  const message = env.NODE_ENV === "development" ? err.message : "Error interno del servidor";
  res.status(500).json({
    success: false,
    message,
    ...(env.NODE_ENV === "development" && { stack: err.stack }),
  });
};
