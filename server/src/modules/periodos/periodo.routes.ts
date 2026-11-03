import { Router } from "express";
import { PeriodoAcademicoController } from "@/modules/periodos/periodo.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("periodos_academicos:listar"), PeriodoAcademicoController.getAll);
router.get(
  "/actual",
  requirePermiso(
    "periodos_academicos:listar",
    "matriculas:listar",
    "cursos:listar",
  ),
  PeriodoAcademicoController.getActual,
);
router.post("/", requirePermiso("periodos_academicos:crear"), PeriodoAcademicoController.create);
router.patch("/", requirePermiso("periodos_academicos:editar"), PeriodoAcademicoController.bulkDisable);
router.patch("/:id", requirePermiso("periodos_academicos:editar"), PeriodoAcademicoController.update);
router.patch("/:id/establecer-actual", requirePermiso("periodos_academicos:establecer_actual"), PeriodoAcademicoController.setActual);

export default router;
