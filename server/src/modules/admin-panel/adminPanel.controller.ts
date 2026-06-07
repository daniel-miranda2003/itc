import { Request, Response, NextFunction } from "express";
import { AdminPanelService } from "@/modules/admin-panel/adminPanel.service";
import {
  paraleloIdParam,
  actividadIdParam,
  actividadIdRouteParam,
  createActividadDto,
  updateActividadDto,
  asistenciaQueryDto,
  asistenciasBatchDto,
  calificacionesBatchDto,
  politicasUpdateDto,
} from "@/modules/admin-panel/adminPanel.dto";
import { ok, created, badRequest, notFound } from "@/utils/response";

export class AdminPanelController {
  static async listarParalelos(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await AdminPanelService.listarParalelos();
      ok(res, data);
    } catch (error: any) {
      next(error);
    }
  }

  static async detalleParalelo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AdminPanelService.detalleParalelo(paraleloId);
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de paralelo inválido");
      if (error.message?.includes("no encontrado"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async actividadesDeParalelo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AdminPanelService.actividadesDeParalelo(paraleloId);
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de paralelo inválido");
      next(error);
    }
  }

  static async crearActividad(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user as any;
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = createActividadDto.parse(req.body);
      const result = await AdminPanelService.crearActividad(
        paraleloId,
        data,
        user.id,
      );
      created(res, result, "Actividad creada exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Datos inválidos", error.errors);
      if (error.message?.includes("no encontrado"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async actualizarActividad(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = actividadIdRouteParam.parse(req.params);
      const data = updateActividadDto.parse(req.body);
      const result = await AdminPanelService.actualizarActividad(id, data);
      ok(res, result, "Actividad actualizada exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Datos inválidos", error.errors);
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async eliminarActividad(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = actividadIdRouteParam.parse(req.params);
      await AdminPanelService.eliminarActividad(id);
      ok(res, null, "Actividad eliminada exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de actividad inválido");
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async horarioParalelo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AdminPanelService.horarioParalelo(paraleloId);
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de paralelo inválido");
      next(error);
    }
  }

  static async calificacionesDeActividad(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { actividadId } = actividadIdParam.parse(req.params);
      const data =
        await AdminPanelService.calificacionesDeActividad(actividadId);
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de actividad inválido");
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async guardarCalificaciones(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { actividadId } = actividadIdParam.parse(req.params);
      const data = calificacionesBatchDto.parse(req.body);
      const result = await AdminPanelService.guardarCalificaciones(
        actividadId,
        data,
      );
      ok(res, result, "Calificaciones guardadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Datos inválidos", error.errors);
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async publicarCalificaciones(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { actividadId } = actividadIdParam.parse(req.params);
      const result =
        await AdminPanelService.publicarCalificaciones(actividadId);
      ok(res, result, "Calificaciones publicadas");
    } catch (error: any) {
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async despublicarCalificaciones(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { actividadId } = actividadIdParam.parse(req.params);
      const result =
        await AdminPanelService.despublicarCalificaciones(actividadId);
      ok(res, result, "Calificaciones despublicadas");
    } catch (error: any) {
      if (error.message?.includes("no encontrada"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async politicasCalificacion(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AdminPanelService.politicasCalificacion(paraleloId);
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "ID de paralelo inválido");
      next(error);
    }
  }

  static async actualizarPoliticas(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = politicasUpdateDto.parse(req.body);
      const result = await AdminPanelService.actualizarPoliticas(
        paraleloId,
        data,
      );
      ok(res, result, "Políticas actualizadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Datos inválidos", error.errors);
      if (error.message?.includes("no encontrado"))
        return notFound(res, error.message);
      next(error);
    }
  }

  static async asistenciasDeParalelo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const { fecha } = asistenciaQueryDto.parse(req.query);
      const data = await AdminPanelService.asistenciasDeParalelo(
        paraleloId,
        fecha,
      );
      ok(res, data);
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Parámetros inválidos", error.errors);
      if (
        error.message?.includes("No hay clases") ||
        error.message?.includes("no tiene horarios") ||
        error.message?.includes("vigencia") ||
        error.message?.includes("feriado")
      ) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async guardarAsistencias(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = asistenciasBatchDto.parse(req.body);
      const result = await AdminPanelService.guardarAsistencias(
        paraleloId,
        data,
      );
      ok(res, result, "Asistencias guardadas correctamente");
    } catch (error: any) {
      if (error.name === "ZodError")
        return badRequest(res, "Datos inválidos", error.errors);
      if (
        error.message?.includes("No hay clases") ||
        error.message?.includes("no tiene horarios") ||
        error.message?.includes("vigencia") ||
        error.message?.includes("feriado")
      ) {
        return badRequest(res, error.message);
      }
      next(error);
    }
  }

  static async diasClaseParalelo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await AdminPanelService.diasClaseParalelo(paraleloId);
      ok(res, data);
    } catch (error: any) {
      next(error);
    }
  }
}
