import { Router } from "express";
import { UsuarioController } from "@/modules/usuarios/usuario.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("/", UsuarioController.getAll);
router.post("/", UsuarioController.create);
router.patch("/:id", UsuarioController.update);
router.post("/bulk-disable", UsuarioController.bulkDisable);

export default router;
