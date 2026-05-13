import { Router } from "express";
import passport from "passport";
import { RolController } from "@/modules/roles/rol.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", RolController.getAll);
router.post("/", RolController.create);
router.put("/:id", RolController.update);
router.delete("/:id", RolController.delete);
router.post("/bulk-disable", RolController.bulkDisable);

export default router;
