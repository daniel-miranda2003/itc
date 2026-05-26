import { Router } from "express";
import passport from "passport";
import { AuthController } from "@/modules/auth/auth.controller";

const router = Router();

router.post("/iniciar-sesion", AuthController.login);
router.post("/cerrar-sesion", AuthController.logout);
router.get(
  "/perfil",
  passport.authenticate("jwt", { session: false }),
  AuthController.profile,
);
router.post("/actualizar-token", AuthController.refresh);

export default router;
