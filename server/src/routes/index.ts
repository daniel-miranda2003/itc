import { Router } from "express";
import authRoutes from "@/modules/auth/auth.routes";
import usuariosRoutes from "@/modules/usuarios/usuario.routes";
import rolesRoutes from "@/modules/roles/rol.routes";
import permisosRoutes from "@/modules/permisos/permiso.routes";
import docentesRoutes from "@/modules/docentes/docente.routes";
import periodosAcademicosRoutes from "@/modules/periodos-academicos/periodoAcademico.routes";
import modalidadesRoutes from "@/modules/modalidades/modalidad.routes";
import programasRoutes from "@/modules/programas/programa.routes";
import aulasRoutes from "@/modules/aulas/aula.routes";
import feriadosAcademicosRoutes from "@/modules/feriados-academicos/feriadoAcademico.routes";
import cursosRoutes from "@/modules/cursos/curso.routes";
import perfilRoutes from "@/modules/perfil/perfil.routes";
import estudiantesRoutes from "@/modules/estudiantes/estudiante.routes";
import matriculasRoutes from "@/modules/matriculas/matricula.routes";
import docentePanelRoutes from "@/modules/docente-panel/docentePanel.routes";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Servidor corriendo!" });
});

router.use("/perfil", perfilRoutes);
router.use("/auth", authRoutes);
router.use("/usuarios", usuariosRoutes);
router.use("/roles", rolesRoutes);
router.use("/permisos", permisosRoutes);
router.use("/docentes", docentesRoutes);
router.use("/periodos-academicos", periodosAcademicosRoutes);
router.use("/modalidades", modalidadesRoutes);
router.use("/programas", programasRoutes);
router.use("/aulas", aulasRoutes);
router.use("/feriados-academicos", feriadosAcademicosRoutes);
router.use("/cursos", cursosRoutes);
router.use("/estudiantes", estudiantesRoutes);
router.use("/matriculas", matriculasRoutes);
router.use("/docente-panel", docentePanelRoutes);

export default router;
