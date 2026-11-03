import { Router } from "express";
import passport from "passport";
import { AdminPanelController } from "@/modules/panel/panel.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

const leerAsistencias = requirePermiso("asistencias:ver", "asistencias:listar");
const leerCalificaciones = requirePermiso(
  "calificaciones:ver",
  "calificaciones:listar",
);
const editarAsistencias = requirePermiso(
  "asistencias:editar",
  "asistencias:crear",
);
const editarCalificaciones = requirePermiso(
  "calificaciones:editar",
  "calificaciones:crear",
);

router.get(
  "/paralelos",
  requirePermiso(
    "asistencias:ver",
    "asistencias:listar",
    "calificaciones:ver",
    "calificaciones:listar",
  ),
  AdminPanelController.listarParalelos,
);
router.get(
  "/paralelos/:paraleloId",
  requirePermiso(
    "asistencias:ver",
    "asistencias:listar",
    "calificaciones:ver",
    "calificaciones:listar",
  ),
  AdminPanelController.detalleParalelo,
);
router.get("/paralelos/:paraleloId/actividades", leerCalificaciones, AdminPanelController.actividadesDeParalelo);
router.post("/paralelos/:paraleloId/actividades", editarCalificaciones, AdminPanelController.crearActividad);
router.patch("/actividades/:id", requirePermiso("calificaciones:editar"), AdminPanelController.actualizarActividad);
router.delete("/actividades/:id", requirePermiso("calificaciones:editar"), AdminPanelController.eliminarActividad);
router.get("/paralelos/:paraleloId/horario", leerAsistencias, AdminPanelController.horarioParalelo);
router.get("/actividades/:actividadId/calificaciones", leerCalificaciones, AdminPanelController.calificacionesDeActividad);
router.post("/actividades/:actividadId/calificaciones", editarCalificaciones, AdminPanelController.guardarCalificaciones);
router.post("/actividades/:actividadId/publicar", requirePermiso("calificaciones:editar"), AdminPanelController.publicarCalificaciones);
router.post("/actividades/:actividadId/despublicar", requirePermiso("calificaciones:editar"), AdminPanelController.despublicarCalificaciones);
router.get("/paralelos/:paraleloId/politicas-calificacion", leerCalificaciones, AdminPanelController.politicasCalificacion);
router.put("/paralelos/:paraleloId/politicas-calificacion", requirePermiso("calificaciones:editar"), AdminPanelController.actualizarPoliticas);
router.get("/paralelos/:paraleloId/asistencias", leerAsistencias, AdminPanelController.asistenciasDeParalelo);
router.post("/paralelos/:paraleloId/asistencias", editarAsistencias, AdminPanelController.guardarAsistencias);
router.get("/paralelos/:paraleloId/dias-clase", leerAsistencias, AdminPanelController.diasClaseParalelo);

export default router;
