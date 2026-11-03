import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AcademicoService } from "@/modules/estudiante/academico/academico.service";
import { ok, badRequest } from "@/utils/response";

const registrarTokenFcmSchema = z.object({
  token: z.string().min(1, "Token FCM requerido"),
});

const LIMITE_MAXIMO = 100;

function leerPaginacion(query: unknown): { page?: number; limit?: number } {
  const q = query as Record<string, unknown>;
  const page = Number.parseInt(String(q?.page ?? ""), 10);
  const limit = Number.parseInt(String(q?.limit ?? ""), 10);
  return {
    page: Number.isInteger(page) && page > 0 ? page : undefined,
    limit:
      Number.isInteger(limit) && limit > 0
        ? Math.min(limit, LIMITE_MAXIMO)
        : undefined,
  };
}

export class AcademicoController {
  static async getCursos(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const cursos = await AcademicoService.getCursos(estudianteId);
      ok(res, cursos, "Cursos obtenidos correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async getCalificaciones(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const { page, limit } = leerPaginacion(req.query);
      const soloActual = (req.query as Record<string, unknown>)?.soloActual === "true";
      const data = await AcademicoService.getCalificaciones(estudianteId, {
        page,
        limit,
        soloActual,
      });
      ok(res, data, "Calificaciones obtenidas correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async getAsistencias(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const { page, limit } = leerPaginacion(req.query);
      const data = await AcademicoService.getAsistencias(estudianteId, { page, limit });
      ok(res, data, "Asistencias obtenidas correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async getRendimiento(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const data = await AcademicoService.getRendimiento(estudianteId);
      ok(res, data, "Rendimiento obtenido correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async getHorarioHoy(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const data = await AcademicoService.getHorarioHoy(estudianteId);
      ok(res, data, "Horario obtenido correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async registrarTokenFcm(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const body = registrarTokenFcmSchema.parse(req.body);
      await AcademicoService.registrarTokenFcm(estudianteId, body.token);
      ok(res, null, "Token FCM registrado correctamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        badRequest(res, "Token inválido");
        return;
      }
      next(error);
    }
  }
}
