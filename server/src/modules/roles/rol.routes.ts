import { Router } from "express";
import passport from "passport";
import { RolController } from "@/modules/roles/rol.controller";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get(
  "/",
  requirePermiso("roles:listar", "usuarios:listar"),
  RolController.list,
);
router.post("/", requirePermiso("roles:crear"), RolController.create);
router.patch("/", requirePermiso("roles:estado"), RolController.bulkDisable);
router.put("/:id", requirePermiso("roles:editar"), RolController.update);
router.delete("/:id", requirePermiso("roles:editar"), RolController.delete);

export default router;
