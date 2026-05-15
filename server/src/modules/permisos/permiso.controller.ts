import { Request, Response, NextFunction } from "express";
import { PermisoService } from "@/modules/permisos/permiso.service";
import {
  createPermisoDto,
  updatePermisoDto,
  bulkDisableDto,
} from "@/modules/permisos/permiso.dto";
import { ok, badRequest, created } from "@/utils/response";

export class PermisoController {
  static async list(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
      const estado = req.query.estado?.toString();
      const result = await PermisoService.list({
        page,
        limit,
        search,
        sortField,
        sortOrder,
        estado,
      });
      ok(res, result, "Permisos obtenidos");
    } catch (error) {
      next(error);
    }
  }

  static async getAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
      const estado = req.query.estado?.toString();
      const permisos = await PermisoService.getAll({
        search,
        sortField,
        sortOrder,
        estado,
      });
      ok(res, permisos, "Permisos obtenidos exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = createPermisoDto.parse(req.body);
      const permiso = await PermisoService.create(data);
      created(res, permiso, "Permiso creado exitosamente");
    } catch (error: any) {
      if (error.message === "El permiso ya existe") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async update(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id as string;
      const data = updatePermisoDto.parse(req.body);
      const permiso = await PermisoService.update(id, data);
      ok(res, permiso, "Permiso actualizado exitosamente");
    } catch (error: any) {
      if (
        error.message === "Permiso no encontrado" ||
        error.message === "Ya existe otro permiso con ese nombre"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async delete(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id as string;
      await PermisoService.delete(id);
      ok(res, null, "Permiso eliminado exitosamente");
    } catch (error: any) {
      if (error.message === "Permiso no encontrado") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async bulkDisable(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { ids } = bulkDisableDto.parse(req.body);
      await PermisoService.bulkDisable(ids);
      ok(res, null, "Permisos deshabilitados exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }
}
