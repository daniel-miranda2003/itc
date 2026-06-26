import { Router } from "express";
import { AulaController } from "@/modules/aulas/aula.controller";
import { HorarioController } from "@/modules/horarios/horario.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/disponibilidad", requirePermiso("PLAN_ACADEMICO_LEER"), HorarioController.disponibilidad);
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), AulaController.getAll);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), AulaController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), AulaController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), AulaController.update);

export default router;
