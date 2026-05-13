import { Router } from "express";
import { CursoController } from "@/modules/cursos/curso.controller";
import { HorarioController } from "@/modules/cursos/horario.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", CursoController.list);
router.post("/bulk-disable", CursoController.bulkDisable);
router.get("/:id", CursoController.getById);
router.post("/", CursoController.create);
router.patch("/:id", CursoController.update);
router.delete("/:id", CursoController.delete);

router.get("/:cursoId/horarios", HorarioController.listar);
router.post("/:cursoId/horarios", HorarioController.crear);
router.put("/:cursoId/horarios/:horarioId", HorarioController.actualizar);
router.delete("/:cursoId/horarios/:horarioId", HorarioController.eliminar);

export default router;
