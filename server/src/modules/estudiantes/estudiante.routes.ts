import { Router } from "express";
import { EstudianteController } from "@/modules/estudiantes/estudiante.controller";
import passport from "passport";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", EstudianteController.getAll);
router.get("/check-ci/:ci", EstudianteController.checkCi);
router.post("/", EstudianteController.handleImageUpload, EstudianteController.create);
router.patch("/", EstudianteController.bulkDisable);
router.get("/:id", EstudianteController.getById);
router.patch("/:id", EstudianteController.handleImageUpload, EstudianteController.update);
router.delete("/:id", EstudianteController.delete);

router.post("/:id/contactos", EstudianteController.addContacto);
router.get("/:id/contactos", EstudianteController.getContactos);
router.delete("/:id/contactos/:contactoId", EstudianteController.deleteContacto);

export default router;
