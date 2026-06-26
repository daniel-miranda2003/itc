import { Router } from "express";
import passport from "passport";
import { BackupController } from "@/modules/backups/backup.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("BACKUPS_LEER"), BackupController.list);
router.post("/", requirePermiso("BACKUPS_CREAR"), BackupController.create);
router.get("/:id/download", requirePermiso("BACKUPS_DESCARGAR"), BackupController.download);
router.delete("/bulk", requirePermiso("BACKUPS_ELIMINAR"), BackupController.bulkDelete);
router.delete("/:id", requirePermiso("BACKUPS_ELIMINAR"), BackupController.delete);
router.post("/:id/retry", requirePermiso("BACKUPS_CREAR"), BackupController.retry);
router.post("/cleanup", requirePermiso("BACKUPS_ELIMINAR"), BackupController.cleanup);

export default router;
