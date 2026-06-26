import { Router } from "express";
import { PeriodoAcademicoController } from "@/modules/periodos-academicos/periodoAcademico.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), PeriodoAcademicoController.getAll);
router.get("/actual", requirePermiso("PLAN_ACADEMICO_LEER"), PeriodoAcademicoController.getActual);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), PeriodoAcademicoController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), PeriodoAcademicoController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), PeriodoAcademicoController.update);
router.patch("/:id/establecer-actual", requirePermiso("PLAN_ACADEMICO_EDITAR"), PeriodoAcademicoController.setActual);

export default router;
