import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { badRequest } from "@/utils/response";

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(err.stack);

  if (err instanceof ZodError) {
    const zodErr = err as ZodError<any>;
    const formattedErrors = zodErr.issues.map((e: any) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    badRequest(res, "Error de validación", formattedErrors);
    return;
  }

  res.status(500).json({
    success: false,
    message: err.message ?? "Error interno",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
