import { Router } from "express";
import { UsuarioController } from "@/modules/usuarios/usuario.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("usuarios:listar"), UsuarioController.getAll);
router.post("/", requirePermiso("usuarios:crear"), UsuarioController.create);
router.patch(
  "/",
  requirePermiso("usuarios:estado"),
  UsuarioController.bulkDisable,
);
router.patch(
  "/:id",
  requirePermiso("usuarios:editar"),
  UsuarioController.update,
);

export default router;
