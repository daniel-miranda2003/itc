import { Request, Response, NextFunction } from "express";
import { AulaService } from "./aula.service";
import { createAulaDto, updateAulaDto, bulkDisableDto } from "./aula.dto";
import { ok, badRequest } from "@/utils/response";

export class AulaController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;

      const result = await AulaService.list({
        page,
        limit,
        search,
        sortField,
        sortOrder,
      });
      ok(res, result, "Aulas obtenidas");
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createAulaDto.parse(req.body);
      const result = await AulaService.create(data);
      ok(res, result, "Aula creada exitosamente");
    } catch (error: any) {
      if (error.message === "Ya existe un aula con ese código") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const data = updateAulaDto.parse(req.body);
      const result = await AulaService.update(id, data);
      ok(res, result, "Aula actualizada exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }

  static async bulkDisable(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = bulkDisableDto.parse(req.body);
      await AulaService.bulkDisable(ids);
      ok(res, null, "Aulas deshabilitadas exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }
}
