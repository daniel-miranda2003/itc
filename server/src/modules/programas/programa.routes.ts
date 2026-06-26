import { Router } from "express";
import passport from "passport";
import { ProgramaController } from "@/modules/programas/programa.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), ProgramaController.getAll);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), ProgramaController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), ProgramaController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), ProgramaController.update);

export default router;
