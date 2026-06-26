import { Router } from "express";
import passport from "passport";
import { ReporteController } from "@/modules/reportes/reporte.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/periodos", requirePermiso("REPORTES_LEER"), ReporteController.getPeriodos);
router.get("/cursos", requirePermiso("REPORTES_LEER"), ReporteController.getCursosByPeriodo);
router.get("/paralelos-curso", requirePermiso("REPORTES_LEER"), ReporteController.getParalelosByCurso);
router.get("/paralelos-periodo", requirePermiso("REPORTES_LEER"), ReporteController.getParalelosByPeriodo);
router.get("/matriculados", requirePermiso("REPORTES_LEER"), ReporteController.getMatriculados);
router.get(
  "/asistencia-consolidada",
  requirePermiso("REPORTES_LEER"),
  ReporteController.getAsistenciaConsolidada,
);
router.get(
  "/calificaciones-finales",
  requirePermiso("REPORTES_LEER"),
  ReporteController.getCalificacionesFinales,
);
router.get("/docentes-periodo", requirePermiso("REPORTES_LEER"), ReporteController.getDocentesPorPeriodo);
router.get("/resumen-ejecutivo", requirePermiso("REPORTES_LEER"), ReporteController.getResumenEjecutivo);

export default router;
