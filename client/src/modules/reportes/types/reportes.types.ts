export type TipoReporte =
  | "MATRICULADOS_POR_CURSO"
  | "ASISTENCIA_CONSOLIDADA"
  | "CALIFICACIONES_FINALES"
  | "DOCENTES_POR_PERIODO"
  | "RESUMEN_EJECUTIVO_GESTION";

export interface PeriodoOption {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  estado: boolean;
  esActual: boolean;
}

export interface CursoOption {
  id: string;
  nombre: string;
}

export interface ParaleloOption {
  id: string;
  nombre: string;
  codigo: string;
  cursos?: { nombre: string };
}

export interface ReporteMeta {
  total: number;
  periodoNombre: string;
  generadoEn: string;
  generadoPor: string;
  notaMinAprobacion?: number;
}

export interface FilaMatriculado {
  numero: number;
  ci: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  genero: string;
  fechaMatricula: string;
  tipoPago: string;
  curso: string;
  paralelo: string;
  turno: string;
  docente: string;
  estadoMatricula: string;
  aprobado: boolean | null;
  notaFinal: number | null;
  pctAsistencia: number | null;
  notaMin: number | null;
  asistenciaMin: number | null;
  apruebaNota: boolean | null;
  apruebaAsistencia: boolean | null;
}

export interface FilaAsistencia {
  numero: number;
  ci: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  totalClases: number;
  presentes: number;
  ausentes: number;
  tardanzas: number;
  licencias: number;
  pctAsistencia: number;
  estado: string;
}

export interface FilaCalificacion {
  numero: number;
  ci: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  notasPorActividad: Record<string, number>;
  promedioPonderado: number;
  estado: string;
  notaMinAprobacion: number;
}

export interface ColumnaActividad {
  id: string;
  titulo: string;
  pesoPct: number;
}

export interface FilaDocente {
  numero: number;
  ci: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  genero: string;
  especialidad: string;
  gradoAcademico: string;
  telefono: string;
  correo: string;
  cursosAsignados: string;
  paralelos: string;
  totalEstudiantes: number;
}

export interface KpiResumen {
  totalMatriculados: number;
  totalDocentes: number;
  totalCursos: number;
  totalParalelos: number;
}

export interface TablaPrograma {
  programa: string;
  cursos: number;
  paralelos: number;
  matriculados: number;
}

export interface ResumenEjecutivo {
  periodo: {
    id: string;
    nombre: string;
    fechaInicio: string;
    fechaFin: string;
    estado: boolean;
    esActual: boolean;
  } | null;
  kpis: KpiResumen;
  tablaPrograma: TablaPrograma[];
  generoCount: { MASCULINO: number; FEMENINO: number; OTRO: number };
  turnoCount: Record<string, number>;
}

export interface FiltrosReporte {
  periodoId: string;
  cursoId?: string;
  paraleloId?: string;
  estado?: string;
  fechaDesde?: string;
  fechaHasta?: string;
}

export interface CatalogoReporteItem {
  tipo: TipoReporte;
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;
}

export const CATALOGO_REPORTES: CatalogoReporteItem[] = [
  {
    tipo: "MATRICULADOS_POR_CURSO",
    titulo: "Nómina de Matriculados",
    descripcion:
      "Lista oficial de estudiantes matriculados por curso en la gestión seleccionada.",
    icono: "Users",
    color: "blue",
  },
  {
    tipo: "ASISTENCIA_CONSOLIDADA",
    titulo: "Consolidado de Asistencia",
    descripcion:
      "Resumen de asistencia por estudiante en un paralelo con porcentaje y estado.",
    icono: "CalendarCheck",
    color: "emerald",
  },
  {
    tipo: "CALIFICACIONES_FINALES",
    titulo: "Calificaciones Finales",
    descripcion:
      "Registro ponderado de calificaciones finales con estado de aprobación.",
    icono: "GraduationCap",
    color: "violet",
  },
  {
    tipo: "DOCENTES_POR_PERIODO",
    titulo: "Nómina de Docentes",
    descripcion:
      "Lista de docentes activos con sus cursos y paralelos asignados en la gestión.",
    icono: "BookUser",
    color: "amber",
  },
  {
    tipo: "RESUMEN_EJECUTIVO_GESTION",
    titulo: "Resumen Ejecutivo",
    descripcion:
      "Vista panorámica de la gestión con KPIs y estadísticas para el Ministerio.",
    icono: "BarChart3",
    color: "rose",
  },
];
