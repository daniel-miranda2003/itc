import { Router } from "express";
import passport from "passport";

import { PermisoController } from "@/modules/permisos/permiso.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", PermisoController.list);
router.post("/", PermisoController.create);
router.patch("/", PermisoController.bulkDisable);
router.put("/:id", PermisoController.update);
router.delete("/:id", PermisoController.delete);

export default router;
