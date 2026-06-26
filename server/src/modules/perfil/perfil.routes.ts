import { Router } from "express";
import passport from "passport";
import { PerfilController } from "./perfil.controller";
import { validateImageContent } from "@/middlewares/imageValidation.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));
router.get("", PerfilController.getProfile);
router.patch("", PerfilController.updateProfile);
router.patch("/imagen", PerfilController.handleImageUpload, validateImageContent, PerfilController.updateImage);
router.get("/dispositivos", PerfilController.getDevices);
router.post("/cambiar-password", PerfilController.cambiarPassword);

export default router;
