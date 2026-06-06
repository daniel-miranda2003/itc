import { Router } from "express";
import passport from "passport";
import { AdminPanelController } from "@/modules/admin-panel/adminPanel.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/paralelos", AdminPanelController.listarParalelos);
router.get("/paralelos/:paraleloId", AdminPanelController.detalleParalelo);
router.get("/paralelos/:paraleloId/actividades", AdminPanelController.actividadesDeParalelo);
router.post("/paralelos/:paraleloId/actividades", AdminPanelController.crearActividad);
router.patch("/actividades/:id", AdminPanelController.actualizarActividad);
router.delete("/actividades/:id", AdminPanelController.eliminarActividad);
router.get("/paralelos/:paraleloId/horario", AdminPanelController.horarioParalelo);
router.get("/actividades/:actividadId/calificaciones", AdminPanelController.calificacionesDeActividad);
router.post("/actividades/:actividadId/calificaciones", AdminPanelController.guardarCalificaciones);
router.post("/actividades/:actividadId/publicar", AdminPanelController.publicarCalificaciones);
router.post("/actividades/:actividadId/despublicar", AdminPanelController.despublicarCalificaciones);
router.get("/paralelos/:paraleloId/politicas-calificacion", AdminPanelController.politicasCalificacion);
router.put("/paralelos/:paraleloId/politicas-calificacion", AdminPanelController.actualizarPoliticas);
router.get("/paralelos/:paraleloId/asistencias", AdminPanelController.asistenciasDeParalelo);
router.post("/paralelos/:paraleloId/asistencias", AdminPanelController.guardarAsistencias);
router.get("/paralelos/:paraleloId/dias-clase", AdminPanelController.diasClaseParalelo);

export default router;
