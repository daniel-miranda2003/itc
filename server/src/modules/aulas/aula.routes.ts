import { Router } from "express";
import { AulaController } from "@/modules/aulas/aula.controller";
import { HorarioController } from "@/modules/cursos/horario.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/disponibilidad", HorarioController.disponibilidad);
router.get("/", AulaController.getAll);
router.post("/", AulaController.create);
router.patch("/:id", AulaController.update);
router.post("/bulk-disable", AulaController.bulkDisable);

export default router;
