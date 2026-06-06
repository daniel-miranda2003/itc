import { Router } from "express";
import { AuditoriaController } from "@/modules/auditoria/auditoria.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", AuditoriaController.listar);
router.get("/sse", AuditoriaController.suscribirSSE);
router.get("/:id", AuditoriaController.obtenerPorId);

export default router;
