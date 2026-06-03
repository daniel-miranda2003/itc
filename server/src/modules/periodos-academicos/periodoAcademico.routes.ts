import { Router } from "express";
import { PeriodoAcademicoController } from "@/modules/periodos-academicos/periodoAcademico.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", PeriodoAcademicoController.getAll);
router.get("/actual", PeriodoAcademicoController.getActual);
router.post("/", PeriodoAcademicoController.create);
router.patch("/", PeriodoAcademicoController.bulkDisable);
router.patch("/:id", PeriodoAcademicoController.update);
router.patch("/:id/establecer-actual", PeriodoAcademicoController.setActual);

export default router;
