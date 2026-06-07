import { Request, Response, NextFunction } from "express";
import { AsistenciaService } from "@/modules/docente-panel/docentePanelAsistencia.service";
import { paraleloIdParam, asistenciaQueryDto, asistenciasBatchDto } from "@/modules/docente-panel/docentePanelAsistencia.dto";
import { ok, badRequest, notFound } from "@/utils/response";

export class AsistenciaController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const { fecha } = asistenciaQueryDto.parse(req.query);
      const data = await AsistenciaService.listarAsistencias(paraleloId, fecha, user.id);
      ok(res, data, "Asistencias obtenidas");
    } catch (error: any) {
      if (error.name === "ZodError") {
        return badRequest(res, "Parámetros inválidos", error.errors);
      }
      if (error.message?.includes("No hay clases") || error.message?.includes("no tiene horarios") || error.message?.includes("vigencia") || error.message?.includes("feriado")) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async save(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = asistenciasBatchDto.parse(req.body);
      const result = await AsistenciaService.guardarAsistencias(paraleloId, data, user.id);
      ok(res, result, "Asistencias guardadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        return badRequest(res, "Datos inválidos", error.errors);
      }
      if (error.message?.includes("No hay clases") || error.message?.includes("no tiene horarios") || error.message?.includes("vigencia") || error.message?.includes("feriado")) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async diasClase(req: Request, res: Response, next: NextFunction) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AsistenciaService.obtenerDiasClase(paraleloId);
      ok(res, data, "Días de clase obtenidos");
    } catch (error: any) {
      next(error);
    }
  }
}
