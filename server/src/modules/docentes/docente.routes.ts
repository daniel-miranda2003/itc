import { Router } from "express";
import { DocenteController } from "@/modules/docentes/docente.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("DOCENTES_LEER"), DocenteController.getAll);
router.get("/detalle/:id", requirePermiso("DOCENTES_LEER"), DocenteController.getDetalle);
router.get("/:id", requirePermiso("DOCENTES_LEER"), DocenteController.getById);
router.post("/", requirePermiso("DOCENTES_CREAR"), DocenteController.create);
router.patch("/", requirePermiso("DOCENTES_EDITAR"), DocenteController.bulkDisable);
router.patch("/:id", requirePermiso("DOCENTES_EDITAR"), DocenteController.update);
router.delete("/:id", requirePermiso("DOCENTES_ELIMINAR"), DocenteController.delete);

export default router;
