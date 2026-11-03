import { Router } from "express";
import passport from "passport";
import { ProgramaController } from "@/modules/programas/programa.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("programas:listar"), ProgramaController.getAll);
router.post("/", requirePermiso("programas:crear"), ProgramaController.create);
router.patch("/", requirePermiso("programas:editar"), ProgramaController.bulkDisable);
router.patch("/:id", requirePermiso("programas:editar"), ProgramaController.update);

export default router;
