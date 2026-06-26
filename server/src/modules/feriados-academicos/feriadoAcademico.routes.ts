import { Router } from "express";
import passport from "passport";
import { FeriadoAcademicoController } from "@/modules/feriados-academicos/feriadoAcademico.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), FeriadoAcademicoController.getAll);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), FeriadoAcademicoController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), FeriadoAcademicoController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), FeriadoAcademicoController.update);

export default router;
