import { Router } from "express";
import passport from "passport";
import { DocentePanelController } from "@/modules/docente/panel/panel.controller";
import { ActividadController } from "@/modules/docente/actividades/actividades.controller";
import { AsistenciaController } from "@/modules/docente/asistencias/asistencias.controller";
import { CalificacionController } from "@/modules/docente/calificaciones/calificaciones.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/mis-paralelos", DocentePanelController.misParalelos);
router.get("/dashboard", DocentePanelController.dashboard);
router.get("/mi-horario", DocentePanelController.miHorario);
router.get("/paralelos/:paraleloId/estudiantes", DocentePanelController.estudiantes);
router.get("/paralelos/:paraleloId/estudiantes/:estudianteId/resumen", DocentePanelController.resumenEstudiante);

router.get("/paralelos/:paraleloId/actividades", ActividadController.list);
router.post("/paralelos/:paraleloId/actividades", ActividadController.create);
router.patch("/actividades/:id", ActividadController.update);
router.delete("/actividades/:id", ActividadController.delete);

router.get("/paralelos/:paraleloId/asistencias", AsistenciaController.list);
router.post("/paralelos/:paraleloId/asistencias", AsistenciaController.save);
router.get("/paralelos/:paraleloId/dias-clase", AsistenciaController.diasClase);

router.get("/actividades/:actividadId/calificaciones", CalificacionController.list);
router.post("/actividades/:actividadId/calificaciones", CalificacionController.save);
router.post("/actividades/:actividadId/publicar", CalificacionController.publish);
router.get("/paralelos/:paraleloId/politicas-calificacion", CalificacionController.politicas);
router.put("/paralelos/:paraleloId/politicas-calificacion", CalificacionController.updatePoliticas);

export default router;
