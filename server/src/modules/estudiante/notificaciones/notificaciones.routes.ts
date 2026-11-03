import { Router } from "express";
import { NotificacionesController } from "@/modules/estudiante/notificaciones/notificaciones.controller";
import { authenticateEstudiante } from "@/modules/estudiante/auth/auth.middleware";

const router = Router();

router.get(
  "/notificaciones",
  authenticateEstudiante,
  NotificacionesController.listar,
);

router.get(
  "/notificaciones/no-leidas",
  authenticateEstudiante,
  NotificacionesController.noLeidas,
);

router.patch(
  "/notificaciones/:id/leer",
  authenticateEstudiante,
  NotificacionesController.marcarLeida,
);

router.put(
  "/notificaciones/leer-todas",
  authenticateEstudiante,
  NotificacionesController.marcarTodasLeidas,
);

router.delete(
  "/notificaciones/:id",
  authenticateEstudiante,
  NotificacionesController.eliminar,
);

export default router;
