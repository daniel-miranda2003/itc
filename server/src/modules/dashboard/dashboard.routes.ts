import { Router } from "express";
import { DashboardController } from "@/modules/dashboard/dashboard.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/kpis", requirePermiso("dashboard:listar"), DashboardController.kpi);
router.get("/asistencia-semanal", requirePermiso("dashboard:listar"), DashboardController.asistenciaSemanal);
router.get("/distribucion-riesgo", requirePermiso("dashboard:listar"), DashboardController.distribucionRiesgo);
router.get("/rendimiento-programas", requirePermiso("dashboard:listar"), DashboardController.rendimientoProgramas);
router.get("/matriculas-historico", requirePermiso("dashboard:listar"), DashboardController.matriculasHistorico);
router.get("/alertas", requirePermiso("dashboard:listar"), DashboardController.alertas);
router.get("/actividad-reciente", requirePermiso("dashboard:listar"), DashboardController.actividadReciente);
router.get("/mock-data", requirePermiso("dashboard:listar"), DashboardController.mockData);
router.get("/estadisticas", requirePermiso("dashboard:listar"), DashboardController.estadisticas);
router.get("/metricas-modelo", requirePermiso("dashboard:listar"), DashboardController.metricasModelo);
router.get("/programas-prediccion", requirePermiso("dashboard:listar"), DashboardController.programasPrediccion);
router.get("/cursos-prediccion", requirePermiso("dashboard:listar"), DashboardController.cursosPrediccion);
router.get("/paralelos-prediccion", requirePermiso("dashboard:listar"), DashboardController.paralelosPrediccion);
router.post("/predecir", requirePermiso("dashboard:listar"), DashboardController.predecir);
router.post("/predecir-masivo", requirePermiso("dashboard:listar"), DashboardController.predecirMasivo);
router.get("/predicciones-paralelo/:paraleloId", requirePermiso("dashboard:listar"), DashboardController.prediccionesParalelo);
router.post("/predicciones/:prediccionId/notificar", requirePermiso("dashboard:listar"), DashboardController.notificarPrediccion);

export default router;
