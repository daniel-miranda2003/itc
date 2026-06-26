import { Router } from "express";
import { CursoController } from "@/modules/cursos/curso.controller";
import { HorarioController } from "@/modules/horarios/horario.controller";
import { validarSolapamientos } from "@/middlewares/validarSolapamientos";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PLAN_ACADEMICO_LEER"), CursoController.getAll);
router.get("/:id", requirePermiso("PLAN_ACADEMICO_LEER"), CursoController.getById);
router.post("/", requirePermiso("PLAN_ACADEMICO_CREAR"), validarSolapamientos, CursoController.create);
router.patch("/", requirePermiso("PLAN_ACADEMICO_EDITAR"), CursoController.bulkDisable);
router.patch("/:id", requirePermiso("PLAN_ACADEMICO_EDITAR"), validarSolapamientos, CursoController.update);
router.delete("/:id", requirePermiso("PLAN_ACADEMICO_LEER"), CursoController.delete);
router.get("/:cursoId/horarios", requirePermiso("PLAN_ACADEMICO_LEER"), HorarioController.listar);
router.post("/:cursoId/horarios", requirePermiso("PLAN_ACADEMICO_CREAR"), HorarioController.crear);
router.put("/:cursoId/horarios/:horarioId", requirePermiso("PLAN_ACADEMICO_EDITAR"), HorarioController.actualizar);
router.delete("/:cursoId/horarios/:horarioId", requirePermiso("PLAN_ACADEMICO_LEER"), HorarioController.eliminar);

export default router;
