import { Request, Response, NextFunction } from "express";
import {
  createModalidadDto,
  updateModalidadDto,
  bulkDisableDto,
} from "@/modules/modalidades/modalidad.dto";
import { ModalidadService } from "@/modules/modalidades/modalidad.service";
import { ok, badRequest } from "@/utils/response";

export class ModalidadController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;

      const result = await ModalidadService.list({
        page,
        limit,
        search,
        sortField,
        sortOrder,
      });
      ok(res, result, "Modalidades obtenidas");
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createModalidadDto.parse(req.body);
      const result = await ModalidadService.create(data);
      ok(res, result, "Modalidad creada exitosamente");
    } catch (error: any) {
      if (error.message === "La modalidad ya existe") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const data = updateModalidadDto.parse(req.body);
      const result = await ModalidadService.update(id, data);
      ok(res, result, "Modalidad actualizada exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }

  static async bulkDisable(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = bulkDisableDto.parse(req.body);
      await ModalidadService.bulkDisable(ids);
      ok(res, null, "Modalidades deshabilitadas exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }
}
