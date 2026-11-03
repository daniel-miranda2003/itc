import { Request, Response, NextFunction } from "express";
import { NotificacionesService } from "@/modules/estudiante/notificaciones/notificaciones.service";
import { ok, notFound } from "@/utils/response";

const LIMITE_MAXIMO = 100;
const LIMITE_POR_DEFECTO = 20;

function leerPaginacion(query: unknown): { page: number; limit: number } {
  const q = query as Record<string, unknown>;
  const page = Number.parseInt(String(q?.page ?? ""), 10);
  const limit = Number.parseInt(String(q?.limit ?? ""), 10);
  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit:
      Number.isInteger(limit) && limit > 0
        ? Math.min(limit, LIMITE_MAXIMO)
        : LIMITE_POR_DEFECTO,
  };
}

export class NotificacionesController {
  static async listar(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const { page, limit } = leerPaginacion(req.query);
      const data = await NotificacionesService.listar(estudianteId, { page, limit });
      ok(res, data, "Notificaciones obtenidas correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async noLeidas(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const count = await NotificacionesService.noLeidas(estudianteId);
      ok(res, { count }, "Conteo obtenido correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async marcarLeida(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const id = req.params.id as string;
      const ok_ = await NotificacionesService.marcarLeida(estudianteId, id);
      if (!ok_) {
        notFound(res, "Notificación no encontrada");
        return;
      }
      ok(res, null, "Marcada como leída");
    } catch (error) {
      next(error);
    }
  }

  static async marcarTodasLeidas(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      await NotificacionesService.marcarTodasLeidas(estudianteId);
      ok(res, null, "Todas marcadas como leídas");
    } catch (error) {
      next(error);
    }
  }

  static async eliminar(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const id = req.params.id as string;
      const ok_ = await NotificacionesService.eliminar(estudianteId, id);
      if (!ok_) {
        notFound(res, "Notificación no encontrada");
        return;
      }
      ok(res, null, "Notificación eliminada");
    } catch (error) {
      next(error);
    }
  }
}
