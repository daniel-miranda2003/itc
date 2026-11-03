import { Router } from "express";
import { SesionController } from "@/modules/sesiones/sesion.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("sesiones:listar"), SesionController.listar);
router.get("/activas", requirePermiso("sesiones:listar"), SesionController.listarActivas);
router.get("/sse", requirePermiso("sesiones:listar"), SesionController.suscribirSSE);
router.get("/:id", requirePermiso("sesiones:ver", "sesiones:listar"), SesionController.obtenerPorId);
router.post("/:id/finalizar", requirePermiso("sesiones:finalizar"), SesionController.finalizarSesion);

export default router;
