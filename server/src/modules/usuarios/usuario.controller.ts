import { Request, Response, NextFunction } from "express";
import { UsuarioService } from "@/modules/usuarios/usuario.service";
import {
  createUsuarioDto,
  updateUsuarioDto,
  bulkDisableDto,
} from "@/modules/usuarios/usuario.dto";
import { ok, badRequest } from "@/utils/response";

export class UsuarioController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string);
      const limit = parseInt(req.query.limit as string);
      const search = req.query.search?.toString();
      const rolId = req.query.rolId?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = parseInt(req.query.sortOrder as string);
      const excludeId = req.user!.id;

      const result = await UsuarioService.list({
        page,
        limit,
        search,
        rolId,
        excludeId,
        sortField,
        sortOrder,
      });
      ok(res, result, "Usuarios obtenidos");
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createUsuarioDto.parse(req.body);
      const adminId = req.user!.id;
      const result = await UsuarioService.create(data, adminId);
      ok(res, result, "Usuario creado exitosamente");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al crear usuario";
      if (msg === "El correo ya está registrado") {
        badRequest(res, msg);
      } else {
        next(error);
      }
    }
  }

  static async update(req: Request<{ id: string }>, res: Response, next: NextFunction) {
    try {
      console.log("Update User Request:", {
        id: req.params.id,
        user: req.user,
      });
      const id = req.params.id as string;
      const data = updateUsuarioDto.parse(req.body);
      console.log("Parsed Update Data:", data);
      const adminRole = req.user?.rol ?? "GERENTE";
      const result = await UsuarioService.update(id, data, adminRole);
      ok(res, result, "Usuario actualizado exitosamente");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al actualizar";
      badRequest(res, msg);
    }
  }

  static async bulkDisable(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = bulkDisableDto.parse(req.body);
      const adminRole = req.user?.rol ?? "GERENTE";
      await UsuarioService.bulkDisable(ids, adminRole);
      ok(res, null, "Usuarios deshabilitados exitosamente");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al deshabilitar";
      badRequest(res, msg);
    }
  }
}
