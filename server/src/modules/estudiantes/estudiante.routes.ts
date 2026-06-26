import { Router } from "express";
import { EstudianteController } from "@/modules/estudiantes/estudiante.controller";
import passport from "passport";
import { requirePermiso } from "@/middlewares/authorize.middleware";

const router = Router();

router.use(passport.authenticate("jwt", { session: false }));

router.get("/", requirePermiso("ESTUDIANTES_LEER"), EstudianteController.getAll);
router.get("/check-ci/:ci", requirePermiso("ESTUDIANTES_LEER"), EstudianteController.checkCi);
router.post("/", requirePermiso("ESTUDIANTES_CREAR"), EstudianteController.handleImageUpload, EstudianteController.create);
router.patch("/", requirePermiso("ESTUDIANTES_EDITAR"), EstudianteController.bulkDisable);
router.get("/:id", requirePermiso("ESTUDIANTES_LEER"), EstudianteController.getById);
router.patch("/:id", requirePermiso("ESTUDIANTES_EDITAR"), EstudianteController.handleImageUpload, EstudianteController.update);
router.delete("/:id", requirePermiso("ESTUDIANTES_ELIMINAR"), EstudianteController.delete);

router.post("/:id/contactos", requirePermiso("ESTUDIANTES_CREAR"), EstudianteController.addContacto);
router.get("/:id/contactos", requirePermiso("ESTUDIANTES_LEER"), EstudianteController.getContactos);
router.delete("/:id/contactos/:contactoId", requirePermiso("ESTUDIANTES_ELIMINAR"), EstudianteController.deleteContacto);

export default router;
