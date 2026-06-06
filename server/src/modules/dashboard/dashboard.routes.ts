import { Router } from "express";
import { DashboardController } from "@/modules/dashboard/dashboard.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/kpis", DashboardController.kpi);
router.get("/asistencia-semanal", DashboardController.asistenciaSemanal);
router.get("/distribucion-riesgo", DashboardController.distribucionRiesgo);
router.get("/rendimiento-programas", DashboardController.rendimientoProgramas);
router.get("/matriculas-historico", DashboardController.matriculasHistorico);
router.get("/alertas", DashboardController.alertas);
router.get("/actividad-reciente", DashboardController.actividadReciente);
router.get("/mock-data", DashboardController.mockData);

export default router;
