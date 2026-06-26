import { Router } from "express";
import { UsuarioController } from "@/modules/usuarios/usuario.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("USUARIOS_LEER"), UsuarioController.getAll);
router.post("/", requirePermiso("USUARIOS_CREAR"), UsuarioController.create);
router.patch(
  "/",
  requirePermiso("USUARIOS_EDITAR"),
  UsuarioController.bulkDisable,
);
router.patch(
  "/:id",
  requirePermiso("USUARIOS_EDITAR"),
  UsuarioController.update,
);

export default router;
