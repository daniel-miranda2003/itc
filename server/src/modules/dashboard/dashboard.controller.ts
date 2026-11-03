import { Request, Response } from "express";
import { DashboardService } from "@/modules/dashboard/dashboard.service";

export class DashboardController {
  static async kpi(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const result = await DashboardService.kpi(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener KPIs";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async asistenciaSemanal(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const result = await DashboardService.asistenciaSemanal(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener datos de asistencia";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async distribucionRiesgo(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const result = await DashboardService.distribucionRiesgo(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener distribución de riesgo";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async rendimientoProgramas(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const result = await DashboardService.rendimientoProgramas(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener rendimiento por programa";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async matriculasHistorico(req: Request, res: Response) {
    try {
      const result = await DashboardService.matriculasHistorico();
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener histórico de matrículas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async alertas(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await DashboardService.alertas(periodoId, limit);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener alertas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async actividadReciente(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await DashboardService.actividadReciente(limit);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener actividad reciente";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async mockData(req: Request, res: Response) {
    try {
      const result = DashboardService.generarMockData();
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al generar datos mock";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async metricasModelo(req: Request, res: Response) {
    try {
      const result = await DashboardService.metricasModelo();
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener métricas del modelo";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async estadisticas(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string | undefined;
      const result = await DashboardService.estadisticas(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener estadísticas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async programasPrediccion(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string;
      if (!periodoId) {
        res.status(400).json({ success: false, message: "periodoId es requerido" });
        return;
      }
      const result = await DashboardService.programasPrediccion(periodoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener programas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async cursosPrediccion(req: Request, res: Response) {
    try {
      const periodoId = req.query.periodoId as string;
      const programaId = req.query.programaId as string;
      if (!periodoId || !programaId) {
        res.status(400).json({ success: false, message: "periodoId y programaId son requeridos" });
        return;
      }
      const result = await DashboardService.cursosPrediccion(periodoId, programaId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener cursos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async paralelosPrediccion(req: Request, res: Response) {
    try {
      const cursoId = req.query.cursoId as string | undefined;
      const result = await DashboardService.paralelosPrediccion(cursoId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener paralelos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async predecir(req: Request, res: Response) {
    try {
      const { paraleloId, contaminacion, umbral } = req.body;
      const result = await DashboardService.predecir(paraleloId, contaminacion, umbral);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al ejecutar predicción";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async prediccionesParalelo(req: Request, res: Response) {
    try {
      const paraleloId = req.params.paraleloId as string;
      const result = await DashboardService.prediccionesParalelo(paraleloId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener predicciones del paralelo";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async predecirMasivo(req: Request, res: Response) {
    try {
      const { periodoId, contaminacion, umbral } = req.body;
      if (!periodoId) {
        res.status(400).json({ success: false, message: "periodoId es requerido" });
        return;
      }
      const result = await DashboardService.predecirMasivo(periodoId, contaminacion, umbral);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al ejecutar predicción masiva";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async notificarPrediccion(req: Request, res: Response) {
    try {
      const prediccionId = req.params.prediccionId as string;
      const result = await DashboardService.notificarPrediccion(prediccionId);
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al notificar al estudiante";
      res.status(500).json({ success: false, message: msg });
    }
  }
}
