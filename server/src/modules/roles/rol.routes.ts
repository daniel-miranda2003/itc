import { Router } from "express";
import passport from "passport";
import { RolController } from "@/modules/roles/rol.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", requirePermiso("ROLES_LEER"), RolController.list);
router.post("/", requirePermiso("ROLES_CREAR"), RolController.create);
router.patch("/", requirePermiso("ROLES_EDITAR"), RolController.bulkDisable);
router.put("/:id", requirePermiso("ROLES_EDITAR"), RolController.update);
router.delete("/:id", requirePermiso("ROLES_LEER"), RolController.delete);

export default router;
