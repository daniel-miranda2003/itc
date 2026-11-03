import { Router } from "express";
import authRoutes from "@/modules/auth/auth.routes";
import usuariosRoutes from "@/modules/usuarios/usuario.routes";
import rolesRoutes from "@/modules/roles/rol.routes";
import permisosRoutes from "@/modules/permisos/permiso.routes";
import docentesRoutes from "@/modules/docentes/docente.routes";
import periodosAcademicosRoutes from "@/modules/periodos/periodo.routes";
import modalidadesRoutes from "@/modules/modalidades/modalidad.routes";
import programasRoutes from "@/modules/programas/programa.routes";
import aulasRoutes from "@/modules/aulas/aula.routes";
import feriadosAcademicosRoutes from "@/modules/feriados/feriado.routes";
import cursosRoutes from "@/modules/cursos/curso.routes";
import perfilRoutes from "@/modules/perfil/perfil.routes";
import estudiantesRoutes from "@/modules/estudiantes/estudiante.routes";
import matriculasRoutes from "@/modules/matriculas/matricula.routes";
import docentePanelRoutes from "@/modules/docente/panel/panel.routes";
import dashboardRoutes from "@/modules/dashboard/dashboard.routes";
import adminPanelRoutes from "@/modules/panel/panel.routes";
import auditoriaRoutes from "@/modules/auditoria/auditoria.routes";
import sesionesRoutes from "@/modules/sesiones/sesion.routes";
import reportesRoutes from "@/modules/reportes/reporte.routes";
import backupRoutes from "@/modules/backups/backup.routes";
import estudianteAuthRoutes from "@/modules/estudiante/auth/auth.routes";
import estudianteAcademicoRoutes from "@/modules/estudiante/academico/academico.routes";
import estudianteNotificacionesRoutes from "@/modules/estudiante/notificaciones/notificaciones.routes";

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
router.use("/admin-panel", adminPanelRoutes);
router.use("/docente-panel", docentePanelRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/auditoria", auditoriaRoutes);
router.use("/sesiones", sesionesRoutes);
router.use("/reportes", reportesRoutes);
router.use("/backups", backupRoutes);
router.use("/mobile", estudianteAuthRoutes);
router.use("/mobile", estudianteAcademicoRoutes);
router.use("/mobile", estudianteNotificacionesRoutes);

export default router;
