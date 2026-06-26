import { Router } from "express";
import { DashboardController } from "@/modules/dashboard/dashboard.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/kpis", requirePermiso("DASHBOARD_LEER"), DashboardController.kpi);
router.get("/asistencia-semanal", requirePermiso("DASHBOARD_LEER"), DashboardController.asistenciaSemanal);
router.get("/distribucion-riesgo", requirePermiso("DASHBOARD_LEER"), DashboardController.distribucionRiesgo);
router.get("/rendimiento-programas", requirePermiso("DASHBOARD_LEER"), DashboardController.rendimientoProgramas);
router.get("/matriculas-historico", requirePermiso("DASHBOARD_LEER"), DashboardController.matriculasHistorico);
router.get("/alertas", requirePermiso("DASHBOARD_LEER"), DashboardController.alertas);
router.get("/actividad-reciente", requirePermiso("DASHBOARD_LEER"), DashboardController.actividadReciente);
router.get("/mock-data", requirePermiso("DASHBOARD_LEER"), DashboardController.mockData);

export default router;
