import { Router } from "express";
import passport from "passport";
import { ReporteController } from "@/modules/reportes/reporte.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/periodos", ReporteController.getPeriodos);
router.get("/cursos", ReporteController.getCursosByPeriodo);
router.get("/paralelos-curso", ReporteController.getParalelosByCurso);
router.get("/paralelos-periodo", ReporteController.getParalelosByPeriodo);
router.get("/matriculados", ReporteController.getMatriculados);
router.get(
  "/asistencia-consolidada",
  ReporteController.getAsistenciaConsolidada,
);
router.get(
  "/calificaciones-finales",
  ReporteController.getCalificacionesFinales,
);
router.get("/docentes-periodo", ReporteController.getDocentesPorPeriodo);
router.get("/resumen-ejecutivo", ReporteController.getResumenEjecutivo);

export default router;
