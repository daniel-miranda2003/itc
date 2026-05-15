import { Router } from "express";
import { PeriodoAcademicoController } from "@/modules/periodos-academicos/periodoAcademico.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", PeriodoAcademicoController.getAll);
router.post("/", PeriodoAcademicoController.create);
router.patch("/:id", PeriodoAcademicoController.update);
router.post("/bulk-disable", PeriodoAcademicoController.bulkDisable);
router.patch("/:id/set-actual", PeriodoAcademicoController.setActual);

export default router;
