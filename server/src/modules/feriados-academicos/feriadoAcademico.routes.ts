import { Router } from "express";
import passport from "passport";

import { FeriadoAcademicoController } from "@/modules/feriados-academicos/feriadoAcademico.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", FeriadoAcademicoController.getAll);
router.post("/", FeriadoAcademicoController.create);
router.patch("/", FeriadoAcademicoController.bulkDisable);
router.patch("/:id", FeriadoAcademicoController.update);

export default router;
