import { Router } from "express";
import { MatriculaController } from "@/modules/matriculas/matricula.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", MatriculaController.list);
router.post("/", MatriculaController.handleImageUpload, MatriculaController.create);
router.patch("/", MatriculaController.bulkDisable);
router.get("/:id", MatriculaController.getById);
router.get("/:id/horario", MatriculaController.getHorario);
router.patch("/:id", MatriculaController.update);
router.delete("/:id", MatriculaController.delete);

export default router;
