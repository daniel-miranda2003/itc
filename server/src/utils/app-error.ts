import { Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

const MENSAJE_INTERNO =
  "Ha ocurrido un problema al procesar la información. Intente nuevamente.";

export class AppError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export interface ErrorControlado {
  status: number;
  message: string;
  errors?: { path: string; message: string }[];
  detalle?: unknown;
}

/**
 * Los textos que llegan desde Prisma, SQL o librerías describen tablas, columnas
 * y sentencias internas; nunca deben llegar al cliente.
 */
export function esTextoDeInfraestructura(message: string): boolean {
  return /prisma|invocation|unique constraint|foreign key|null constraint|violates|unknown argument|validation(.*)?error|database|\btable\b|column .* does not exist|ECONNREFUSED|P20\d\d|⚠️|Invalid `|"transactionclient|transaction/i.test(
    message,
  );
}

function estadoPorTexto(message: string): number {
  if (/no encontrad|no existe|not found/i.test(message)) return 404;
  if (/acceso|autoriz|permiso/i.test(message)) return 403;
  if (/no autenticad|sesi[oó]n (expirada|inválida)/i.test(message)) return 401;
  if (/ya existe|duplicad|conflicto|solap|ocupada|cruce|en uso/i.test(message))
    return 409;
  return 400;
}

export function clasificarError(error: unknown): ErrorControlado {
  if (error instanceof ZodError) {
    return {
      status: 400,
      message: "Error de validación",
      errors: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    };
  }

  if (error instanceof AppError) {
    return { status: error.status, message: error.message };
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002":
        return {
          status: 409,
          message:
            "Ya existe un registro con esa información. Revise los datos repetidos.",
        };
      case "P2003":
        return {
          status: 400,
          message: "La opción seleccionada ya no está disponible.",
        };
      case "P2025":
        return {
          status: 404,
          message: "El registro ya no se encuentra disponible.",
        };
      default:
        return { status: 500, message: MENSAJE_INTERNO };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return { status: 400, message: "La información enviada no es válida." };
  }

  // Sólo los errores de dominio (instancias literales de Error lanzadas por el
  // codigo de la app) pueden mostrar su texto; los de libreria se sanitizan.
  if (
    error instanceof Error &&
    error.constructor === Error &&
    error.message.trim() &&
    !esTextoDeInfraestructura(error.message)
  ) {
    const status = Number((error as Error & { status?: number }).status);
    const detalle = (error as Error & { detalle?: unknown }).detalle;
    return {
      status:
        status >= 400 && status <= 499 ? status : estadoPorTexto(error.message),
      message: error.message,
      ...(detalle === undefined ? {} : { detalle }),
    };
  }

  return { status: 500, message: MENSAJE_INTERNO };
}

export function respondError(
  res: Response,
  error: unknown,
  contexto?: string,
): void {
  const controlado = clasificarError(error);

  if (controlado.status >= 500) {
    console.error(
      `[ERROR] ${contexto ? `${contexto} — ` : ""}`,
      error instanceof Error ? error.stack : error,
    );
  }

  res.status(controlado.status).json({
    success: false,
    message: controlado.message,
    ...(controlado.errors && { errors: controlado.errors }),
    ...(controlado.detalle !== undefined && { detalle: controlado.detalle }),
  });
}
