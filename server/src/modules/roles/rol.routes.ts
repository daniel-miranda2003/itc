import { Router } from "express";
import passport from "passport";
import { RolController } from "@/modules/roles/rol.controller";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", RolController.list);
router.post("/", RolController.create);
router.patch("/", RolController.bulkDisable);
router.put("/:id", RolController.update);
router.delete("/:id", RolController.delete);

export default router;
