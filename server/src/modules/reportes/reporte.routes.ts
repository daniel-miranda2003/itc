import { Router } from "express";
import passport from "passport";
import { ReporteController } from "@/modules/reportes/reporte.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/periodos", requirePermiso("reportes:listar"), ReporteController.getPeriodos);
router.get("/cursos", requirePermiso("reportes:listar"), ReporteController.getCursosByPeriodo);
router.get("/paralelos-curso", requirePermiso("reportes:listar"), ReporteController.getParalelosByCurso);
router.get("/paralelos-periodo", requirePermiso("reportes:listar"), ReporteController.getParalelosByPeriodo);
router.get("/matriculados", requirePermiso("reportes:listar"), ReporteController.getMatriculados);
router.get(
  "/asistencia-consolidada",
  requirePermiso("reportes:listar"),
  ReporteController.getAsistenciaConsolidada,
);
router.get(
  "/calificaciones-finales",
  requirePermiso("reportes:listar"),
  ReporteController.getCalificacionesFinales,
);
router.get("/docentes-periodo", requirePermiso("reportes:listar"), ReporteController.getDocentesPorPeriodo);
router.get("/resumen-ejecutivo", requirePermiso("reportes:listar"), ReporteController.getResumenEjecutivo);
router.get("/riesgo", requirePermiso("reportes:listar"), ReporteController.getRiesgoPdf);

export default router;
