import path from "path";
import { Request, Response, NextFunction } from "express";
import { MatriculaService } from "@/modules/matriculas/matricula.service";
import {
  createMatriculaDto,
  updateMatriculaDto,
} from "@/modules/matriculas/matricula.dto";
import { uploadEstudianteImage } from "@/utils/upload";

export class MatriculaController {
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

  static async list(req: Request, res: Response) {
    try {
      const {
        page = "1",
        limit = "10",
        search,
        sortField,
        sortOrder,
        estado,
        periodoId,
        programaId,
      } = req.query as Record<string, string | string[]>;

      const getString = (
        val: string | string[] | undefined,
      ): string | undefined => (Array.isArray(val) ? val[0] : val);

      const result = await MatriculaService.list({
        page: parseInt(getString(page) || "1"),
        limit: parseInt(getString(limit) || "10"),
        search: getString(search),
        sortField: getString(sortField),
        sortOrder: sortOrder ? parseInt(getString(sortOrder)!) : undefined,
        estado: getString(estado),
        periodoId: getString(periodoId),
        programaId: getString(programaId),
      });

      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener matrículas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const matricula = await MatriculaService.getById(id);
      res.json({ success: true, data: matricula });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Matrícula no encontrada";
      res.status(404).json({ success: false, message: msg });
    }
  }

  static async getHorario(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const horario = await MatriculaService.getHorario(id);
      res.json({ success: true, data: horario });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener horario";
      res.status(404).json({ success: false, message: msg });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const body = req.body;

      if (body.contactos && typeof body.contactos === "string") {
        body.contactos = JSON.parse(body.contactos);
      }

      if (!body.estudianteId) {
        const fechaNac = body.fechaNacimiento
          ? new Date(body.fechaNacimiento)
          : undefined;

        body.estudiante = {
          apellido: String(body.apellido || "").trim(),
          segundoApellido: String(body.segundoApellido || "").trim(),
          nombre: String(body.nombre || "").trim(),
          ci: String(body.ci || "").trim(),
          correo: String(body.correo || "").trim(),
          telefono: String(body.telefono || "").trim(),
          genero: String(body.genero || "").trim(),
          fechaNacimiento: fechaNac,
          lugarNacimiento: body.lugarNacimiento
            ? String(body.lugarNacimiento).trim()
            : undefined,
        };

        if ((req as any).file) {
          const file = (req as any).file;
          const relativePath = file.path
            .replace(process.cwd() + path.sep, "")
            .replace(/\\/g, "/");
          body.estudiante.imagen = relativePath;
        }
      } else {
        delete body.estudiante;
      }

      const data = createMatriculaDto.parse(body);
      const result = await MatriculaService.createEnrollment(
        data,
        req.user?.id,
      );
      const response: any = {
        success: true,
        data: result.estudiante,
        message: "Matrícula registrada exitosamente",
      };
      if (result.password) {
        response.credentials = {
          usuario: result.appUsuario,
          password: result.password,
        };
      }
      res.status(201).json(response);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación",
          errors: (error as any).errors,
        });
      }
      const rawMsg =
        error instanceof Error ? error.message : "Error al registrar matrícula";
      if (rawMsg.startsWith("SCHEDULE_CONFLICT:")) {
        const conflictingCourse = rawMsg.replace("SCHEDULE_CONFLICT:", "");
        return res.status(409).json({
          success: false,
          message:
            "El estudiante ya tiene un curso activo con horarios que se superponen",
          conflictingCourse,
        });
      }
      res.status(500).json({ success: false, message: rawMsg });
    }
  }

  static async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const data = updateMatriculaDto.parse(req.body);
      const matricula = await MatriculaService.update(id, data, req.user?.id);
      res.json({
        success: true,
        data: matricula,
        message: "Matrícula actualizada exitosamente",
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          message: "Error de validación",
          errors: (error as any).errors,
        });
      }
      const rawMsg =
        error instanceof Error
          ? error.message
          : "Error al actualizar matrícula";
      if (rawMsg.startsWith("SCHEDULE_CONFLICT:")) {
        const conflictingCourse = rawMsg.replace("SCHEDULE_CONFLICT:", "");
        return res.status(409).json({
          success: false,
          message:
            "El estudiante ya tiene un curso activo con horarios que se superponen",
          conflictingCourse,
        });
      }
      res
        .status(rawMsg.includes("no encontrada") ? 404 : 500)
        .json({ success: false, message: rawMsg });
    }
  }

  static async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      await MatriculaService.delete(id);
      res.json({ success: true, message: "Matrícula eliminada exitosamente" });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al eliminar matrícula";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async bulkDisable(req: Request, res: Response) {
    try {
      const { ids } = req.body as { ids: unknown };
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Debe seleccionar al menos una matrícula",
        });
      }
      const result = await MatriculaService.bulkDisable(ids as string[]);
      res.json({
        success: true,
        data: result,
        message: "Matrículas deshabilitadas exitosamente",
      });
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : "Error al deshabilitar matrículas";
      res.status(500).json({ success: false, message: msg });
    }
  }
}
