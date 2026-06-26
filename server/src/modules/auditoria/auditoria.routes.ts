import { Router } from "express";
import { AuditoriaController } from "@/modules/auditoria/auditoria.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("MONITOREO_LEER"), AuditoriaController.listar);
router.get("/sse", requirePermiso("MONITOREO_LEER"), AuditoriaController.suscribirSSE);
router.get("/:id", requirePermiso("MONITOREO_LEER"), AuditoriaController.obtenerPorId);

export default router;
