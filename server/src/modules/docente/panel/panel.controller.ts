import { Request, Response } from "express";
import { DocentePanelService } from "@/modules/docente/panel/panel.service";
import {
  paraleloIdParam,
  estudianteEnParaleloParams,
} from "@/modules/docente/panel/panel.dto";
import { respondError } from "@/utils/app-error";

export class DocentePanelController {
  static async misParalelos(req: Request, res: Response) {
    try {
      const user = req.user as any;
      if (!user || user.tipo !== "docente") {
        return res
          .status(403)
          .json({ success: false, message: "Acceso solo para docentes" });
      }
      const data = await DocentePanelService.misParalelos(user.id);
      res.json({ success: true, data });
    } catch (error) {
      respondError(res, error, "panel del docente");
    }
  }

  static async miHorario(req: Request, res: Response) {
    try {
      const user = req.user as any;
      if (!user || user.tipo !== "docente") {
        return res
          .status(403)
          .json({ success: false, message: "Acceso solo para docentes" });
      }
      const data = await DocentePanelService.miHorario(user.id);
      res.json({ success: true, data });
    } catch (error) {
      respondError(res, error, "panel del docente");
    }
  }

  static async estudiantes(req: Request, res: Response) {
    try {
      const user = req.user as any;
      if (!user || user.tipo !== "docente") {
        return res
          .status(403)
          .json({ success: false, message: "Acceso solo para docentes" });
      }
      const { paraleloId } = paraleloIdParam.parse(req.params);
      const data = await DocentePanelService.estudiantesDeParalelo(
        paraleloId,
        user.id,
      );
      res.json({ success: true, data });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res
          .status(400)
          .json({ success: false, message: "ID de paralelo inválido" });
      }
      respondError(res, error, "panel del docente");
    }
  }

  static async resumenEstudiante(req: Request, res: Response) {
    try {
      const user = req.user as any;
      if (!user || user.tipo !== "docente") {
        return res
          .status(403)
          .json({ success: false, message: "Acceso solo para docentes" });
      }
      const { paraleloId, estudianteId } = estudianteEnParaleloParams.parse(
        req.params,
      );
      const data = await DocentePanelService.resumenEstudiante(
        paraleloId,
        estudianteId,
        user.id,
      );
      res.json({ success: true, data });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res
          .status(400)
          .json({ success: false, message: "Parámetros inválidos" });
      }
      respondError(res, error, "panel del docente");
    }
  }

  static async dashboard(req: Request, res: Response) {
    try {
      const user = req.user as any;
      if (!user || user.tipo !== "docente") {
        return res
          .status(403)
          .json({ success: false, message: "Acceso solo para docentes" });
      }
      const data = await DocentePanelService.dashboard(user.id);
      res.json({ success: true, data });
    } catch (error) {
      respondError(res, error, "panel del docente");
    }
  }
}
