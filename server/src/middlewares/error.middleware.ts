import { Request, Response, NextFunction } from "express";
import { clasificarError } from "@/utils/app-error";

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const controlado = clasificarError(err);

  if (controlado.status >= 500) {
    console.error("[ERROR]", err.stack);
  }

  res.status(controlado.status).json({
    success: false,
    message: controlado.message,
    ...(controlado.errors && { errors: controlado.errors }),
  });
};
