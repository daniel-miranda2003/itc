import { Request, Response } from "express";
import { DocenteService } from "@/modules/docentes/docente.service";
import {
  createDocenteDto,
  updateDocenteDto,
  bulkDisableDto,
} from "@/modules/docentes/docente.dto";

export class DocenteController {
  static async getAll(req: Request, res: Response) {
    try {
      const { search, sortField, sortOrder, estado } = req.query;

      const result = await DocenteService.getAll({
        search: search as string,
        sortField: sortField as string,
        sortOrder: sortOrder ? parseInt(sortOrder as string) : undefined,
        estado: estado as string | undefined,
      });

      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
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
        estado,
      } = req.query;

      const result = await DocenteService.list({
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        search: search as string,
        sortField: sortField as string,
        sortOrder: sortOrder ? parseInt(sortOrder as string) : undefined,
        estado: estado as string | undefined,
      });

      res.json({
        success: true,
        data: {
          docentes: result.docentes,
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || "Error al obtener docentes",
      });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const docente = await DocenteService.getById(id as string);

      res.json({
        success: true,
        data: docente,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message || "Docente no encontrado",
      });
    }
  }

  static async getDetalle(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const detalle = await DocenteService.getDetalle(id as string);

      res.json({
        success: true,
        data: detalle,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message || "Docente no encontrado",
      });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const createDocenteData = createDocenteDto.parse(req.body);

      const result = await DocenteService.create(createDocenteData, (req as any).user?.id);

      res.status(201).json({
        success: true,
        data: result.docente,
        message: "Docente creado exitosamente",
      });
    } catch (error: any) {
      console.error("Docente Create Controller Error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación en el formulario",
          errors: error.errors,
        });
      }
      res.status(500).json({
        success: false,
        message: error.message || "Error al crear docente",
      });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateDocenteData = updateDocenteDto.parse(req.body);

      const docente = await DocenteService.update(
        id as string,
        updateDocenteData,
        (req as any).user?.id,
      );

      res.json({
        success: true,
        data: docente,
        message: "Docente actualizado exitosamente",
      });
    } catch (error: any) {
      console.error("Docente Update Controller Error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación en los datos",
          errors: error.errors,
        });
      }
      res.status(error.message.includes("encontrado") ? 404 : 500).json({
        success: false,
        message: error.message || "Error al actualizar docente",
      });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await DocenteService.delete(id as string);

      res.json({
        success: true,
        data: result,
        message: "Docente eliminado exitosamente",
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || "Error al eliminar docente",
      });
    }
  }

  static async bulkDisable(req: Request, res: Response) {
    try {
      const bulkDisableData = bulkDisableDto.parse(req.body);

      const result = await DocenteService.bulkDisable(bulkDisableData.ids);

      res.json({
        success: true,
        data: result,
        message: "Docentes deshabilitados exitosamente",
      });
    } catch (error: any) {
      if (error.errors) {
        res.status(400).json({
          success: false,
          message: "Error de validación",
          errors: error.errors,
        });
      } else {
        res.status(500).json({
          success: false,
          message: error.message || "Error al deshabilitar docentes",
        });
      }
    }
  }
}
