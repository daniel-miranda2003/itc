import { Router } from "express";
import passport from "passport";
import { BackupController } from "@/modules/backups/backup.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("backups:listar"), BackupController.list);
router.post("/", requirePermiso("backups:crear"), BackupController.create);
router.get("/:id/download", requirePermiso("backups:descargar"), BackupController.download);
router.delete("/bulk", requirePermiso("backups:eliminar"), BackupController.bulkDelete);
router.delete("/:id", requirePermiso("backups:eliminar"), BackupController.delete);
router.post("/:id/retry", requirePermiso("backups:crear"), BackupController.retry);
router.post("/cleanup", requirePermiso("backups:eliminar"), BackupController.cleanup);

export default router;
