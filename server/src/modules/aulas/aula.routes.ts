import { Router } from "express";
import { AulaController } from "@/modules/aulas/aula.controller";
import { HorarioController } from "@/modules/horarios/horario.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/disponibilidad", HorarioController.disponibilidad);
router.get("/", AulaController.getAll);
router.post("/", AulaController.create);
router.patch("/", AulaController.bulkDisable);
router.patch("/:id", AulaController.update);

export default router;
