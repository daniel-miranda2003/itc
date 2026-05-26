import { Router } from "express";
import { DocenteController } from "@/modules/docentes/docente.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", DocenteController.getAll);
router.get("/:id", DocenteController.getById);
router.post("/", DocenteController.create);
router.patch("/", DocenteController.bulkDisable);
router.patch("/:id", DocenteController.update);
router.delete("/:id", DocenteController.delete);

export default router;
