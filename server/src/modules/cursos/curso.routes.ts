import { Router } from "express";
import { CursoController } from "@/modules/cursos/curso.controller";
import { HorarioController } from "@/modules/horarios/horario.controller";
import { validarSolapamientos } from "@/middlewares/validarSolapamientos";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("cursos:listar"), CursoController.getAll);
router.get(
  "/:id",
  requirePermiso("cursos:ver", "cursos:listar"),
  CursoController.getById,
);
router.post(
  "/",
  requirePermiso("cursos:crear"),
  validarSolapamientos,
  CursoController.create,
);
router.patch("/", requirePermiso("cursos:editar"), CursoController.bulkDisable);
router.patch(
  "/:id",
  requirePermiso("cursos:editar"),
  validarSolapamientos,
  CursoController.update,
);
router.delete("/:id", requirePermiso("cursos:editar"), CursoController.delete);
router.get(
  "/:cursoId/horarios",
  requirePermiso("cursos:ver", "cursos:listar"),
  HorarioController.listar,
);
router.post(
  "/:cursoId/horarios",
  requirePermiso("cursos:crear"),
  HorarioController.crear,
);
router.put(
  "/:cursoId/horarios/:horarioId",
  requirePermiso("cursos:editar"),
  HorarioController.actualizar,
);
router.delete(
  "/:cursoId/horarios/:horarioId",
  requirePermiso("cursos:editar"),
  HorarioController.eliminar,
);

export default router;
