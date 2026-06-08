import { Request, Response } from "express";
import { CursoService } from "@/modules/cursos/curso.service";
import { createCursoDto, updateCursoDto } from "@/modules/cursos/curso.dto";

export class CursoController {
  static async getAll(req: Request, res: Response) {
    try {
      const {
        search,
        sortField,
        sortOrder,
        docenteId,
        periodoId,
        programaId,
        modalidadId,
        aulaId,
        estado,
      } = req.query as Record<string, string | string[]>;

      const getString = (
        val: string | string[] | undefined,
      ): string | undefined => (Array.isArray(val) ? val[0] : val);

      const result = await CursoService.getAll({
        search: getString(search),
        sortField: getString(sortField),
        sortOrder: sortOrder ? parseInt(getString(sortOrder)!) : undefined,
        docenteId: getString(docenteId),
        periodoId: getString(periodoId),
        programaId: getString(programaId),
        modalidadId: getString(modalidadId),
        aulaId: getString(aulaId),
        estado: getString(estado),
      });

      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al listar cursos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async list(req: Request, res: Response) {
    try {
      const {
        page = "1",
        limit = "10",
        search,
        sortField,
        sortOrder,
        docenteId,
        periodoId,
        programaId,
        modalidadId,
        aulaId,
        estado,
      } = req.query as Record<string, string | string[]>;

      const getString = (
        val: string | string[] | undefined,
      ): string | undefined => (Array.isArray(val) ? val[0] : val);

      const result = await CursoService.list({
        page: parseInt(getString(page) || "1"),
        limit: parseInt(getString(limit) || "10"),
        search: getString(search),
        sortField: getString(sortField),
        sortOrder: sortOrder ? parseInt(getString(sortOrder)!) : undefined,
        docenteId: getString(docenteId),
        periodoId: getString(periodoId),
        programaId: getString(programaId),
        modalidadId: getString(modalidadId),
        aulaId: getString(aulaId),
        estado: getString(estado),
      });

      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener cursos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const curso = await CursoService.getById(id);
      res.json({ success: true, data: curso });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Curso no encontrado";
      res.status(404).json({ success: false, message: msg });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const data = createCursoDto.parse(req.body);
      const curso = await CursoService.create(data, req.user?.id);
      res.status(201).json({
        success: true,
        data: curso,
        message: "Curso creado exitosamente",
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación",
          errors: (error as any).errors,
        });
      }
      const msg =
        error instanceof Error ? error.message : "Error al crear curso";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const data = updateCursoDto.parse(req.body);
      const curso = await CursoService.update(id, data, req.user?.id);
      res.json({
        success: true,
        data: curso,
        message: "Curso actualizado exitosamente",
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación",
          errors: (error as any).errors,
        });
      }
      const msg =
        error instanceof Error ? error.message : "Error al actualizar curso";
      res
        .status(msg.includes("encontrado") ? 404 : 500)
        .json({ success: false, message: msg });
    }
  }

  static async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      await CursoService.delete(id);
      res.json({ success: true, message: "Curso eliminado exitosamente" });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al eliminar curso";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async bulkDisable(req: Request, res: Response) {
    try {
      const { ids } = req.body as { ids: unknown };
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Debe seleccionar al menos un curso",
        });
      }
      const result = await CursoService.bulkDisable(ids as string[]);
      res.json({
        success: true,
        data: result,
        message: "Cursos deshabilitados exitosamente",
      });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al deshabilitar cursos";
      res.status(500).json({ success: false, message: msg });
    }
  }
}
