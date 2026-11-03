import { Router } from "express";
import { AuthController } from "@/modules/estudiante/auth/auth.controller";
import { authenticateEstudiante } from "@/modules/estudiante/auth/auth.middleware";
import { loginRateLimiter, mfaRateLimiter, reenvioRateLimiter } from "@/middlewares/rateLimiter.middleware";

const router = Router();

router.post(
  "/estudiantes/iniciar-sesion",
  loginRateLimiter,
  AuthController.loginEstudiante,
);
router.post(
  "/estudiantes/cerrar-sesion",
  AuthController.logoutEstudiante,
);
router.post(
  "/estudiantes/actualizar-token",
  AuthController.refreshEstudiante,
);
router.get(
  "/estudiantes/perfil",
  authenticateEstudiante,
  AuthController.getPerfil,
);
router.get(
  "/estudiantes/contactos",
  authenticateEstudiante,
  AuthController.getContactos,
);
router.post(
  "/estudiantes/recuperar-credenciales",
  AuthController.recuperarCredenciales,
);
router.post(
  "/estudiantes/cambiar-contrasena",
  authenticateEstudiante,
  AuthController.cambiarContrasena,
);
router.post(
  "/estudiantes/mfa/verificar",
  mfaRateLimiter,
  AuthController.verificarMfa,
);
router.post(
  "/estudiantes/mfa/reenviar",
  reenvioRateLimiter,
  AuthController.reenviarCodigoMfa,
);
router.get(
  "/estudiantes/mfa/estado",
  authenticateEstudiante,
  AuthController.estadoMfa,
);
router.post(
  "/estudiantes/mfa/enviar-codigo-activacion",
  authenticateEstudiante,
  AuthController.enviarCodigoActivacionMfa,
);
router.post(
  "/estudiantes/mfa/activar",
  authenticateEstudiante,
  AuthController.activarMfa,
);
router.post(
  "/estudiantes/mfa/desactivar",
  authenticateEstudiante,
  AuthController.desactivarMfa,
);

export default router;
