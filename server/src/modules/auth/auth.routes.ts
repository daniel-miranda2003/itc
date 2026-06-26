import { Router } from "express";
import passport from "passport";
import { AuthController } from "@/modules/auth/auth.controller";
import { loginRateLimiter, mfaRateLimiter, reenvioRateLimiter } from "@/middlewares/rateLimiter.middleware";

const router = Router();

router.post("/iniciar-sesion", loginRateLimiter, AuthController.login);
router.post("/cerrar-sesion", AuthController.logout);
router.get("/perfil", passport.authenticate("jwt", { session: false }), AuthController.profile);
router.post("/actualizar-token", AuthController.refresh);

router.post("/mfa/verificar", mfaRateLimiter, AuthController.verificarMfa);
router.post("/mfa/reenviar", reenvioRateLimiter, AuthController.reenviarCodigo);
router.post("/mfa/activar", passport.authenticate("jwt", { session: false }), AuthController.activarMfa);
router.post("/mfa/desactivar", passport.authenticate("jwt", { session: false }), AuthController.desactivarMfa);
router.get("/mfa/estado", passport.authenticate("jwt", { session: false }), AuthController.estadoMfa);
router.post("/mfa/enviar-codigo-activacion", passport.authenticate("jwt", { session: false }), AuthController.enviarCodigoActivacionMfa);
router.post("/mfa/toggle", passport.authenticate("jwt", { session: false }), AuthController.toggleMfa);

router.post("/cambiar-password", passport.authenticate("jwt", { session: false }), AuthController.cambiarPassword);
router.post("/completar-setup", AuthController.completarSetup);

export default router;
