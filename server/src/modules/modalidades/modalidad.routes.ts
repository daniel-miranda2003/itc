import { Router } from "express";
import { ModalidadController } from "@/modules/modalidades/modalidad.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();
router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), ModalidadController.getAll);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), ModalidadController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), ModalidadController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), ModalidadController.update);

export default router;
