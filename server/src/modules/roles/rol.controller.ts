import { Request, Response, NextFunction } from "express";
import {
  createRolDto,
  updateRolDto,
  bulkDisableDto,
} from "@/modules/roles/rol.dto";
import { RolService } from "@/modules/roles/rol.service";
import { ok, badRequest, created } from "@/utils/response";

export class RolController {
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
      const result = await RolService.list({
        page,
        limit,
        search,
        sortField,
        sortOrder,
        estado,
      });
      ok(res, result, "Roles obtenidos");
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
      const roles = await RolService.getAll({ search, sortField, sortOrder, estado });
      ok(res, roles, "Roles obtenidos exitosamente");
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
      const data = createRolDto.parse(req.body);
      const rol = await RolService.create(data);
      created(res, rol, "Rol creado exitosamente");
    } catch (error: any) {
      if (error.message === "El rol ya existe") {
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
      const data = updateRolDto.parse(req.body);
      const rol = await RolService.update(id, data);
      ok(res, rol, "Rol actualizado exitosamente");
    } catch (error: any) {
      if (
        error.message === "Rol no encontrado" ||
        error.message ===
          "No se puede renombrar el rol de Administrador principal" ||
        error.message === "Ya existe otro rol con ese nombre"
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
      await RolService.delete(id);
      ok(res, null, "Rol eliminado exitosamente");
    } catch (error: any) {
      if (
        error.message === "Rol no encontrado" ||
        error.message === "No se puede eliminar el rol de Administrador" ||
        error.message ===
          "No se puede eliminar el rol porque tiene usuarios asignados"
      ) {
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
      await RolService.bulkDisable(ids);
      ok(res, null, "Roles deshabilitados exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }
}
