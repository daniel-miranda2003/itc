import { Request, Response } from "express";
import { HorarioService } from "@/modules/horarios/horario.service";
import {
  horarioBodyDto,
  disponibilidadQueryDto,
} from "@/modules/horarios/horario.dto";
import { respondError } from "@/utils/app-error";

export class HorarioController {
  static async listar(req: Request, res: Response) {
    try {
      const cursoId = req.params["cursoId"] as string;
      const data = await HorarioService.listarPorCurso(cursoId);
      res.json({ success: true, data });
    } catch (err) {
      respondError(res, err, "listar horarios");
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
    } catch (err) {
      respondError(res, err, "crear horario");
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
    } catch (err) {
      respondError(res, err, "actualizar horario");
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
    } catch (err) {
      respondError(res, err, "eliminar horario");
    }
  }

  static async disponibilidad(req: Request, res: Response) {
    try {
      const query = disponibilidadQueryDto.parse(req.query);
      const data = await HorarioService.disponibilidadAulas(query);
      res.json({ success: true, data });
    } catch (err) {
      respondError(res, err, "consultar disponibilidad de aulas");
    }
  }
}
