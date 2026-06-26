import { Request, Response, NextFunction } from "express";
import { CalificacionService } from "@/modules/docente-panel/docentePanelCalificacion.service";
import {
  actividadIdParam,
  calificacionesBatchDto,
  paraleloIdParam,
  politicasUpdateDto,
} from "@/modules/docente-panel/docentePanelCalificacion.dto";
import { ok, badRequest, notFound } from "@/utils/response";

export class CalificacionController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { actividadId } = actividadIdParam.parse(req.params);
      const data = await CalificacionService.listarPorActividad(
        actividadId,
        user.id,
      );
      ok(res, data, "Calificaciones obtenidas");
    } catch (error: any) {
      if (error.name === "ZodError") {
        return badRequest(res, "Parámetros inválidos", error.errors);
      }
      if (error.message?.includes("no encontrada")) {
        return notFound(res, error.message);
      }
      if (error.message?.includes("acceso")) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async save(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { actividadId } = actividadIdParam.parse(req.params);
      const data = calificacionesBatchDto.parse(req.body);
      const result = await CalificacionService.guardarCalificaciones(
        actividadId,
        data,
        user.id,
      );
      ok(res, result, "Calificaciones guardadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        return badRequest(res, "Datos inválidos", error.errors);
      }
      if (error.message?.includes("no encontrada")) {
        return notFound(res, error.message);
      }
      if (error.message?.includes("acceso")) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async politicas(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await CalificacionService.obtenerPoliticas(paraleloId, user.id);
      ok(res, data, "Políticas de calificación obtenidas");
    } catch (error: any) {
      if (error.message?.includes("acceso")) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async updatePoliticas(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const user = req.user as any;
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = politicasUpdateDto.parse(req.body);
      const result = await CalificacionService.actualizarPoliticas(
        paraleloId,
        data,
        user.id,
      );
      ok(res, result, "Políticas actualizadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        return badRequest(res, "Datos inválidos", error.errors);
      }
      if (error.message?.includes("no encontrado")) {
        return notFound(res, error.message);
      }
      next(error);
    }
  }

  static async publish(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { actividadId } = actividadIdParam.parse(req.params);
      const result = await CalificacionService.publicar(actividadId, user.id);
      ok(res, result, "Calificaciones publicadas");
    } catch (error: any) {
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      if (error.message?.includes("acceso"))
        return badRequest(res, error.message);
      next(error);
    }
  }
}
