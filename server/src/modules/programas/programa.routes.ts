import { Router } from "express";
import passport from "passport";
import { ProgramaController } from "@/modules/programas/programa.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", ProgramaController.getAll);
router.post("/", ProgramaController.create);
router.patch("/:id", ProgramaController.update);
router.post("/bulk-disable", ProgramaController.bulkDisable);

export default router;
