import { Router } from "express";
import { MatriculaController } from "@/modules/matriculas/matricula.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("matriculas:listar"), MatriculaController.list);
router.post("/", requirePermiso("matriculas:crear"), MatriculaController.handleImageUpload, MatriculaController.create);
router.patch("/", requirePermiso("matriculas:editar"), MatriculaController.bulkDisable);
router.get("/:id", requirePermiso("matriculas:ver", "matriculas:listar"), MatriculaController.getById);
router.get("/:id/horario", requirePermiso("matriculas:ver", "matriculas:listar"), MatriculaController.getHorario);
router.patch("/:id", requirePermiso("matriculas:editar"), MatriculaController.update);
router.delete("/:id", requirePermiso("matriculas:editar"), MatriculaController.delete);

export default router;
