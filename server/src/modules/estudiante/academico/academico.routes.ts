import { Router } from "express";
import { AcademicoController } from "@/modules/estudiante/academico/academico.controller";
import { authenticateEstudiante } from "@/modules/estudiante/auth/auth.middleware";

const router = Router();

router.get(
  "/estudiantes/mis-cursos",
  authenticateEstudiante,
  AcademicoController.getCursos,
);
router.get(
  "/estudiantes/mis-calificaciones",
  authenticateEstudiante,
  AcademicoController.getCalificaciones,
);
router.get(
  "/estudiantes/mis-asistencias",
  authenticateEstudiante,
  AcademicoController.getAsistencias,
);
router.get(
  "/estudiantes/mi-rendimiento",
  authenticateEstudiante,
  AcademicoController.getRendimiento,
);
router.get(
  "/estudiantes/horario-hoy",
  authenticateEstudiante,
  AcademicoController.getHorarioHoy,
);
router.post(
  "/estudiantes/registrar-token-fcm",
  authenticateEstudiante,
  AcademicoController.registrarTokenFcm,
);

export default router;
