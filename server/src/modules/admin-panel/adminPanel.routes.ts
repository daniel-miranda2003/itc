import { Router } from "express";
import passport from "passport";
import { AdminPanelController } from "@/modules/admin-panel/adminPanel.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/paralelos", requirePermiso("ASISTENCIAS_LEER", "CALIFICACIONES_LEER"), AdminPanelController.listarParalelos);
router.get("/paralelos/:paraleloId", requirePermiso("ASISTENCIAS_LEER", "CALIFICACIONES_LEER"), AdminPanelController.detalleParalelo);
router.get("/paralelos/:paraleloId/actividades", requirePermiso("CALIFICACIONES_LEER"), AdminPanelController.actividadesDeParalelo);
router.post("/paralelos/:paraleloId/actividades", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.crearActividad);
router.patch("/actividades/:id", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.actualizarActividad);
router.delete("/actividades/:id", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.eliminarActividad);
router.get("/paralelos/:paraleloId/horario", requirePermiso("ASISTENCIAS_LEER"), AdminPanelController.horarioParalelo);
router.get("/actividades/:actividadId/calificaciones", requirePermiso("CALIFICACIONES_LEER"), AdminPanelController.calificacionesDeActividad);
router.post("/actividades/:actividadId/calificaciones", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.guardarCalificaciones);
router.post("/actividades/:actividadId/publicar", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.publicarCalificaciones);
router.post("/actividades/:actividadId/despublicar", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.despublicarCalificaciones);
router.get("/paralelos/:paraleloId/politicas-calificacion", requirePermiso("CALIFICACIONES_LEER"), AdminPanelController.politicasCalificacion);
router.put("/paralelos/:paraleloId/politicas-calificacion", requirePermiso("CALIFICACIONES_EDITAR"), AdminPanelController.actualizarPoliticas);
router.get("/paralelos/:paraleloId/asistencias", requirePermiso("ASISTENCIAS_LEER"), AdminPanelController.asistenciasDeParalelo);
router.post("/paralelos/:paraleloId/asistencias", requirePermiso("ASISTENCIAS_EDITAR"), AdminPanelController.guardarAsistencias);
router.get("/paralelos/:paraleloId/dias-clase", requirePermiso("ASISTENCIAS_LEER"), AdminPanelController.diasClaseParalelo);

export default router;
