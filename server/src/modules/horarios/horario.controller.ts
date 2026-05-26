import { Request, Response } from "express";
import { HorarioService } from "@/modules/horarios/horario.service";
import {
  horarioBodyDto,
  disponibilidadQueryDto,
} from "@/modules/horarios/horario.dto";

export class HorarioController {
  static async listar(req: Request, res: Response) {
    try {
      const cursoId = req.params["cursoId"] as string;
      const data = await HorarioService.listarPorCurso(cursoId);
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async crear(req: Request, res: Response) {
    try {
      const cursoId = req.params["cursoId"] as string;
      const body = horarioBodyDto.parse(req.body);
      const horario = await HorarioService.crear(cursoId, body, req.user?.id);
      res
        .status(201)
        .json({ success: true, data: horario, message: "Horario creado" });
    } catch (err: any) {
      if (err.name === "ZodError") {
        return res
          .status(400)
          .json({ success: false, message: "Validación", errors: err.errors });
      }
      if (err.status === 409) {
        return res
          .status(409)
          .json({ success: false, message: err.message, detalle: err.detalle });
      }
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async actualizar(req: Request, res: Response) {
    try {
      const cursoId = req.params["cursoId"] as string;
      const horarioId = req.params["horarioId"] as string;
      const body = horarioBodyDto.parse(req.body);
      const horario = await HorarioService.actualizar(
        cursoId,
        horarioId,
        body,
        req.user?.id,
      );
      res.json({
        success: true,
        data: horario,
        message: "Horario actualizado",
      });
    } catch (err: any) {
      if (err.name === "ZodError") {
        return res
          .status(400)
          .json({ success: false, message: "Validación", errors: err.errors });
      }
      if (err.status === 409) {
        return res
          .status(409)
          .json({ success: false, message: err.message, detalle: err.detalle });
      }
      const status = err.message?.includes("no encontrado") ? 404 : 500;
      res.status(status).json({ success: false, message: err.message });
    }
  }

  static async eliminar(req: Request, res: Response) {
    try {
      const cursoId = req.params["cursoId"] as string;
      const horarioId = req.params["horarioId"] as string;
      const result = await HorarioService.eliminar(
        cursoId,
        horarioId,
        req.user?.id,
      );
      res.json({ success: true, data: result, message: "Horario eliminado" });
    } catch (err: any) {
      const status = err.message?.includes("no encontrado") ? 404 : 500;
      res.status(status).json({ success: false, message: err.message });
    }
  }

  static async disponibilidad(req: Request, res: Response) {
    try {
      const query = disponibilidadQueryDto.parse(req.query);
      const data = await HorarioService.disponibilidadAulas(query);
      res.json({ success: true, data });
    } catch (err: any) {
      if (err.name === "ZodError") {
        const detail = err.errors
          .map((e: any) => `${e.path.join(".")}: ${e.message}`)
          .join(", ");
        return res.status(400).json({
          success: false,
          message: `Validación: ${detail}`,
          errors: err.errors,
        });
      }
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
