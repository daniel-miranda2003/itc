import { Router } from "express";
import passport from "passport";
import { PermisoController } from "@/modules/permisos/permiso.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("PERMISOS_LEER"), PermisoController.list);
router.post("/", requirePermiso("PERMISOS_CREAR"), PermisoController.create);
router.patch("/", requirePermiso("PERMISOS_EDITAR"), PermisoController.bulkDisable);
router.put("/:id", requirePermiso("PERMISOS_EDITAR"), PermisoController.update);
router.delete("/:id", requirePermiso("PERMISOS_LEER"), PermisoController.delete);

export default router;
