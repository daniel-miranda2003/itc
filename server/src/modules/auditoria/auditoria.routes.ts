import { Router } from "express";
import { AuditoriaController } from "@/modules/auditoria/auditoria.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("auditoria:listar"), AuditoriaController.listar);
router.get("/sse", requirePermiso("auditoria:listar"), AuditoriaController.suscribirSSE);
router.get("/:id", requirePermiso("auditoria:ver", "auditoria:listar"), AuditoriaController.obtenerPorId);

export default router;
