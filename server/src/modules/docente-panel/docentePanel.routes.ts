import { Router } from "express";
import passport from "passport";
import { DocentePanelController } from "@/modules/docente-panel/docentePanel.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/mis-paralelos", DocentePanelController.misParalelos);
router.get("/mi-horario", DocentePanelController.miHorario);
router.get("/paralelos/:paraleloId/estudiantes", DocentePanelController.estudiantes);

export default router;
