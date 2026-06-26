import { Router } from "express";
import { SesionController } from "@/modules/sesiones/sesion.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("MONITOREO_LEER"), SesionController.listar);
router.get("/activas", requirePermiso("MONITOREO_LEER"), SesionController.listarActivas);
router.get("/sse", requirePermiso("MONITOREO_LEER"), SesionController.suscribirSSE);
router.get("/:id", requirePermiso("MONITOREO_LEER"), SesionController.obtenerPorId);
router.post("/:id/finalizar", requirePermiso("MONITOREO_ADMINISTRAR"), SesionController.finalizarSesion);

export default router;
