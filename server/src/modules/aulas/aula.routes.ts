import { Router } from "express";
import { AulaController } from "@/modules/aulas/aula.controller";
import { HorarioController } from "@/modules/horarios/horario.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/disponibilidad", requirePermiso("aulas:listar"), HorarioController.disponibilidad);
router.get("/", requirePermiso("aulas:listar"), AulaController.getAll);
router.post("/", requirePermiso("aulas:crear"), AulaController.create);
router.patch("/", requirePermiso("aulas:editar"), AulaController.bulkDisable);
router.patch("/:id", requirePermiso("aulas:editar"), AulaController.update);

export default router;
