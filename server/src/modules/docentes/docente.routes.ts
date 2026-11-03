import { Router } from "express";
import { DocenteController } from "@/modules/docentes/docente.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("docentes:listar"), DocenteController.getAll);
router.get("/detalle/:id", requirePermiso("docentes:ver", "docentes:listar"), DocenteController.getDetalle);
router.get("/:id", requirePermiso("docentes:ver", "docentes:listar"), DocenteController.getById);
router.post("/", requirePermiso("docentes:crear"), DocenteController.create);
router.patch("/", requirePermiso("docentes:editar"), DocenteController.bulkDisable);
router.patch("/:id", requirePermiso("docentes:editar"), DocenteController.update);
router.delete("/:id", requirePermiso("docentes:editar"), DocenteController.delete);

export default router;
