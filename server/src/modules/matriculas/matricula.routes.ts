import { Router } from "express";
import { MatriculaController } from "@/modules/matriculas/matricula.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("MATRICULA_LEER"), MatriculaController.list);
router.post("/", requirePermiso("MATRICULA_CREAR"), MatriculaController.handleImageUpload, MatriculaController.create);
router.patch("/", requirePermiso("MATRICULA_EDITAR"), MatriculaController.bulkDisable);
router.get("/:id", requirePermiso("MATRICULA_LEER"), MatriculaController.getById);
router.get("/:id/horario", requirePermiso("MATRICULA_LEER"), MatriculaController.getHorario);
router.patch("/:id", requirePermiso("MATRICULA_EDITAR"), MatriculaController.update);
router.delete("/:id", requirePermiso("MATRICULA_LEER"), MatriculaController.delete);

export default router;
