import { Request, Response, NextFunction } from "express";
import { FeriadoAcademicoService } from "@/modules/feriados-academicos/feriadoAcademico.service";
import {
  createFeriadoAcademicoDto,
  updateFeriadoAcademicoDto,
  bulkDisableDto,
} from "@/modules/feriados-academicos/feriadoAcademico.dto";
import { ok, badRequest } from "@/utils/response";

export class FeriadoAcademicoController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
      const estado = req.query.estado?.toString();
      const result = await FeriadoAcademicoService.getAll({
        search,
        sortField,
        sortOrder,
        estado,
      });
      ok(res, result, "Feriados académicos obtenidos");
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createFeriadoAcademicoDto.parse(req.body);
      const result = await FeriadoAcademicoService.create(data, req.user?.id);
      ok(res, result, "Feriado académico creado exitosamente");
    } catch (error: any) {
      if (error.message === "Ya existe un feriado en esa fecha") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const data = updateFeriadoAcademicoDto.parse(req.body);
      const result = await FeriadoAcademicoService.update(
        id,
        data,
        req.user?.id,
      );
      ok(res, result, "Feriado académico actualizado exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }

  static async bulkDisable(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = bulkDisableDto.parse(req.body);
      await FeriadoAcademicoService.bulkDisable(ids);
      ok(res, null, "Feriados académicos deshabilitados exitosamente");
    } catch (error: any) {
      badRequest(res, error.message);
    }
  }
}
