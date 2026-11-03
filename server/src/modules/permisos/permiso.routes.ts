import { Router } from "express";
import passport from "passport";
import { PermisoController } from "@/modules/permisos/permiso.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("permisos:listar"), PermisoController.list);
router.post("/", requirePermiso("permisos:crear"), PermisoController.create);
router.patch("/", requirePermiso("permisos:estado"), PermisoController.bulkDisable);
router.put("/:id", requirePermiso("permisos:editar"), PermisoController.update);
router.delete("/:id", requirePermiso("permisos:editar"), PermisoController.delete);

export default router;
