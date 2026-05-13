import { Router } from "express";
import passport from "passport";

import { PermisoController } from "@/modules/permisos/permiso.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", PermisoController.getAll);
router.post("/", PermisoController.create);
router.put("/:id", PermisoController.update);
router.delete("/:id", PermisoController.delete);
router.post("/bulk-disable", PermisoController.bulkDisable);

export default router;
