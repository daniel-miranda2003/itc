import { DashboardService } from "../../modules/dashboard/dashboard.service";
export class DashboardController {
    static async kpi(req, res) {
        try {
            const periodoId = req.query.periodoId;
            const result = await DashboardService.kpi(periodoId);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener KPIs";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async asistenciaSemanal(req, res) {
        try {
            const periodoId = req.query.periodoId;
            const result = await DashboardService.asistenciaSemanal(periodoId);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener datos de asistencia";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async distribucionRiesgo(req, res) {
        try {
            const periodoId = req.query.periodoId;
            const result = await DashboardService.distribucionRiesgo(periodoId);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener distribución de riesgo";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async rendimientoProgramas(req, res) {
        try {
            const periodoId = req.query.periodoId;
            const result = await DashboardService.rendimientoProgramas(periodoId);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener rendimiento por programa";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async matriculasHistorico(req, res) {
        try {
            const result = await DashboardService.matriculasHistorico();
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener histórico de matrículas";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async alertas(req, res) {
        try {
            const periodoId = req.query.periodoId;
            const limit = parseInt(req.query.limit) || 10;
            const result = await DashboardService.alertas(periodoId, limit);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener alertas";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async actividadReciente(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 20;
            const result = await DashboardService.actividadReciente(limit);
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener actividad reciente";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async mockData(req, res) {
        try {
            const result = DashboardService.generarMockData();
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al generar datos mock";
            res.status(500).json({ success: false, message: msg });
        }
    }
}
