import path from "path";
import fs from "fs";
import { Request, Response, NextFunction } from "express";
import { EstudianteService } from "@/modules/estudiantes/estudiante.service";
import {
  createEstudianteDto,
  updateEstudianteDto,
  createContactoEstudianteDto,
} from "@/modules/estudiantes/estudiante.dto";
import { uploadEstudianteImage } from "@/utils/upload";

export class EstudianteController {
  static async list(req: Request, res: Response) {
    try {
      const {
        page = "1",
        limit = "10",
        search,
        sortField,
        sortOrder,
        estado,
      } = req.query as Record<string, string | string[]>;

      const getString = (
        val: string | string[] | undefined,
      ): string | undefined => (Array.isArray(val) ? val[0] : val);

      const result = await EstudianteService.list({
        page: parseInt(getString(page) || "1"),
        limit: parseInt(getString(limit) || "10"),
        search: getString(search),
        sortField: getString(sortField),
        sortOrder: sortOrder ? parseInt(getString(sortOrder)!) : undefined,
        estado: getString(estado),
      });

      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener estudiantes";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const { search, sortField, sortOrder, estado } = req.query as Record<
        string,
        string | string[]
      >;
      const getString = (
        val: string | string[] | undefined,
      ): string | undefined => (Array.isArray(val) ? val[0] : val);

      const result = await EstudianteService.getAll({
        search: getString(search),
        sortField: getString(sortField),
        sortOrder: sortOrder ? parseInt(getString(sortOrder)!) : undefined,
        estado: getString(estado),
      });

      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al listar estudiantes";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const estudiante = await EstudianteService.getById(id);
      res.json({ success: true, data: estudiante });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Estudiante no encontrado";
      res.status(404).json({ success: false, message: msg });
    }
  }

  static async checkCi(req: Request<{ ci: string }>, res: Response) {
    try {
      const { ci } = req.params;
      const estudiante = await EstudianteService.findByCi(ci);
      return res.json({
        success: true,
        exists: !!estudiante,
        estudiante: estudiante ?? undefined,
      });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al verificar CI";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static handleImageUpload = (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    uploadEstudianteImage(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err instanceof Error ? err.message : "Error al subir imagen",
        });
      }
      next();
    });
  };

  static async create(req: Request, res: Response) {
    try {
      const body = req.body;

      if (body.contactos) {
        body.contactos = JSON.parse(body.contactos);
      }
      if (body.fechaNacimiento) {
        body.fechaNacimiento = new Date(body.fechaNacimiento);
      }

      const data = createEstudianteDto.parse(body);

      if ((req as any).file) {
        const file = (req as any).file;
        const relativePath = file.path
          .replace(process.cwd() + "/", "")
          .replace(/\\/g, "/");
        data.imagen = relativePath;
      }

      const estudiante = await EstudianteService.create(data, req.user?.id);
      res.status(201).json({
        success: true,
        data: estudiante,
        message: "Estudiante registrado exitosamente",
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
        error instanceof Error ? error.message : "Error al crear estudiante";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const body = req.body;

      if ((req as any).file) {
        const file = (req as any).file;
        const relativePath = file.path
          .replace(process.cwd() + path.sep, "")
          .replace(/\\/g, "/");
        body.imagen = relativePath;

        const old = await EstudianteService.getById(id);
        if (old?.imagen) {
          const oldPath = path.join(process.cwd(), old.imagen);
          if (fs.existsSync(oldPath) && !oldPath.includes("..")) {
            fs.unlinkSync(oldPath);
          }
        }
      }

      const data = updateEstudianteDto.parse(body);
      const estudiante = await EstudianteService.update(id, data, req.user?.id);
      res.json({
        success: true,
        data: estudiante,
        message: "Estudiante actualizado exitosamente",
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
        error instanceof Error
          ? error.message
          : "Error al actualizar estudiante";
      res
        .status(msg.includes("no encontrado") ? 404 : 500)
        .json({ success: false, message: msg });
    }
  }

  static async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      await EstudianteService.delete(id);
      res.json({ success: true, message: "Estudiante eliminado exitosamente" });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al eliminar estudiante";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async bulkDisable(req: Request, res: Response) {
    try {
      const { ids } = req.body as { ids: unknown };
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Debe seleccionar al menos un estudiante",
        });
      }
      const result = await EstudianteService.bulkDisable(ids as string[]);
      res.json({
        success: true,
        data: result,
        message: "Estudiantes deshabilitados exitosamente",
      });
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : "Error al deshabilitar estudiantes";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async addContacto(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const data = createContactoEstudianteDto.parse(req.body);
      const contacto = await EstudianteService.addContacto(id, data);
      res.status(201).json({
        success: true,
        data: contacto,
        message: "Contacto de emergencia agregado",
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
        error instanceof Error ? error.message : "Error al agregar contacto";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getContactos(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const contactos = await EstudianteService.getContactos(id);
      res.json({ success: true, data: contactos });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener contactos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async deleteContacto(
    req: Request<{ id: string; contactoId: string }>,
    res: Response,
  ) {
    try {
      const { contactoId } = req.params;
      await EstudianteService.deleteContacto(contactoId);
      res.json({ success: true, message: "Contacto eliminado" });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al eliminar contacto";
      res.status(500).json({ success: false, message: msg });
    }
  }
}
