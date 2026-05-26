import { Router } from "express";
import passport from "passport";
import { ModalidadController } from "@/modules/modalidades/modalidad.controller";

const router = Router();
router.use(passport.authenticate("jwt", { session: false }));
router.get("/", ModalidadController.getAll);
router.post("/", ModalidadController.create);
router.patch("/", ModalidadController.bulkDisable);
router.patch("/:id", ModalidadController.update);

export default router;
