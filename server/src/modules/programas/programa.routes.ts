import { Router } from "express";
import passport from "passport";
import { ProgramaController } from "@/modules/programas/programa.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", ProgramaController.getAll);
router.post("/", ProgramaController.create);
router.patch("/", ProgramaController.bulkDisable);
router.patch("/:id", ProgramaController.update);

export default router;
