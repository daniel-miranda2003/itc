import { Router } from "express";
import passport from "passport";
import { ModalidadController } from "@/modules/modalidades/modalidad.controller";

const router = Router();
router.use(passport.authenticate("jwt", { session: false }));
router.get("/", ModalidadController.getAll);
router.post("/", ModalidadController.create);
router.patch("/:id", ModalidadController.update);
router.post("/bulk-disable", ModalidadController.bulkDisable);

export default router;
