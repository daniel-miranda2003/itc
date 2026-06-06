import { Router } from "express";
import { SesionController } from "@/modules/sesiones/sesion.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", SesionController.listar);
router.get("/activas", SesionController.listarActivas);
router.get("/sse", SesionController.suscribirSSE);
router.get("/:id", SesionController.obtenerPorId);
router.post("/:id/finalizar", SesionController.finalizarSesion);

export default router;
