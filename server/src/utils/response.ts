import { Response } from "express";
import { esTextoDeInfraestructura } from "@/utils/app-error";

const MENSAJE_INTERNO =
  "Ha ocurrido un problema al procesar la información. Intente nuevamente.";

/** Evita que mensajes técnicos (Prisma, SQL, librerías) lleguen a la interfaz. */
function proteger(msg: string): string {
  if (esTextoDeInfraestructura(msg)) {
    console.error("[ERROR] Mensaje de infraestructura bloqueado:", msg);
    return MENSAJE_INTERNO;
  }
  return msg;
}

export const ok = (res: Response, data: unknown, message = "OK") =>
  res.status(200).json({ success: true, message, data });

export const created = (
  res: Response,
  data: unknown,
  message = "Creado correctamente",
) => res.status(201).json({ success: true, message, data });

export const badRequest = (
  res: Response,
  message = "Datos inválidos",
  errors?: unknown,
) =>
  res.status(400).json({ success: false, message: proteger(message), errors });

export const conflict = (res: Response, message = "El registro ya existe") =>
  res.status(409).json({ success: false, message: proteger(message) });

export const notFound = (res: Response, message = "No encontrado") =>
  res.status(404).json({ success: false, message: proteger(message) });

export const unauthorized = (res: Response, message = "No autorizado") =>
  res.status(401).json({ success: false, message: proteger(message) });

export const forbidden = (res: Response, message = "Acceso denegado") =>
  res.status(403).json({ success: false, message: proteger(message) });

export const serverError = (res: Response, error?: unknown) => {
  return res
    .status(500)
    .json({ success: false, message: "Error interno del servidor" });
};
