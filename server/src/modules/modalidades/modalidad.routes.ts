import { Router } from "express";
import { ModalidadController } from "@/modules/modalidades/modalidad.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();
router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("modalidades:listar"), ModalidadController.getAll);
router.post("/", requirePermiso("modalidades:crear"), ModalidadController.create);
router.patch("/", requirePermiso("modalidades:editar"), ModalidadController.bulkDisable);
router.patch("/:id", requirePermiso("modalidades:editar"), ModalidadController.update);

export default router;
