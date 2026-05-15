import { Router } from "express";
import { CursoController } from "@/modules/cursos/curso.controller";
import { HorarioController } from "@/modules/cursos/horario.controller";
import { validarSolapamientos } from "@/middlewares/validarSolapamientos";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", CursoController.getAll);
router.post("/bulk-disable", CursoController.bulkDisable);
router.get("/:id", CursoController.getById);
router.post("/", validarSolapamientos, CursoController.create);
router.patch("/:id", validarSolapamientos, CursoController.update);
router.delete("/:id", CursoController.delete);
router.get("/:cursoId/horarios", HorarioController.listar);
router.post("/:cursoId/horarios", HorarioController.crear);
router.put("/:cursoId/horarios/:horarioId", HorarioController.actualizar);
router.delete("/:cursoId/horarios/:horarioId", HorarioController.eliminar);

export default router;
