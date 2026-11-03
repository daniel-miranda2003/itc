import { Router } from "express";
import { EstudianteController } from "@/modules/estudiantes/estudiante.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("estudiantes:listar"), EstudianteController.getAll);
router.get("/check-ci/:ci", requirePermiso("estudiantes:listar"), EstudianteController.checkCi);
router.post("/", requirePermiso("estudiantes:crear"), EstudianteController.handleImageUpload, EstudianteController.create);
router.patch("/", requirePermiso("estudiantes:editar"), EstudianteController.bulkDisable);
router.get("/:id", requirePermiso("estudiantes:ver", "estudiantes:listar"), EstudianteController.getById);
router.patch("/:id", requirePermiso("estudiantes:editar"), EstudianteController.handleImageUpload, EstudianteController.update);
router.delete("/:id", requirePermiso("estudiantes:editar"), EstudianteController.delete);

router.post("/:id/contactos", requirePermiso("estudiantes:crear"), EstudianteController.addContacto);
router.get("/:id/contactos", requirePermiso("estudiantes:ver", "estudiantes:listar"), EstudianteController.getContactos);
router.delete("/:id/contactos/:contactoId", requirePermiso("estudiantes:editar"), EstudianteController.deleteContacto);

export default router;
