import { Router } from "express";
import passport from "passport";
import { FeriadoAcademicoController } from "@/modules/feriados/feriado.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get(
  "/",
  requirePermiso("feriados_academicos:listar"),
  FeriadoAcademicoController.getAll,
);
router.post(
  "/",
  requirePermiso("feriados_academicos:crear"),
  FeriadoAcademicoController.create,
);
router.patch(
  "/",
  requirePermiso("feriados_academicos:editar"),
  FeriadoAcademicoController.bulkDisable,
);
router.patch(
  "/:id",
  requirePermiso("feriados_academicos:editar"),
  FeriadoAcademicoController.update,
);

export default router;
