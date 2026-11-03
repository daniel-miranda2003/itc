import { z } from "zod";

export const mobileEstudianteIdDto = z.object({
  estudianteId: z.string().uuid("ID de estudiante inválido"),
});

export type MobileEstudianteIdDto = z.infer<typeof mobileEstudianteIdDto>;

export interface MobileCursoDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  fechaInicio: Date;
  fechaFin: Date | null;
  modalidad: string;
  gestion: {
    id: string;
    nombre: string;
    esActual: boolean;
  };
  paralelo: {
    codigo: string;
    nombre: string;
    turno: string;
  };
  docente: {
    id: string;
    nombre: string;
    apellido: string;
    segundoApellido: string;
  };
  horarios: {
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    aula: string | null;
    aulaCodigo: string | null;
  }[];
  fechaInscripcion: Date;
}

export interface MobileCalificacionGrupoDto {
  gestion: {
    id: string;
    nombre: string;
    esActual: boolean;
  };
  curso: {
    id: string;
    nombre: string;
  };
  paralelo: string;
  promedio: number;
  actividades: {
    titulo: string;
    tipo: string;
    pesoPct: number | null;
    puntaje: number;
    fechaEntrega: Date;
    publicada: boolean;
  }[];
}

export interface MobileAsistenciaGrupoDto {
  gestion: {
    id: string;
    nombre: string;
    esActual: boolean;
  };
  curso: {
    id: string;
    nombre: string;
  };
  paralelo: string;
  total: number;
  presente: number;
  ausente: number;
  licencia: number;
  tarde: number;
  registros: {
    fecha: Date;
    estado: string;
    entradaEn: Date | null;
    salidaEn: Date | null;
    justificacion: string | null;
  }[];
}

export interface MobileRendimientoDto {
  promedioGeneral: number;
  totalCursos: number;
  totalActividadesEvaluadas: number;
  cursos: {
    curso: {
      id: string;
      nombre: string;
      gestion: string;
    };
    paralelo: string;
    promedio: number | null;
    actividadesEvaluadas: number;
    asistencia: number | null;
    totalClases: number;
  }[];
}

export interface MobileHorarioHoyDto {
  diaSemana: string;
  fecha: Date;
  horarios: {
    curso: string;
    paralelo: string;
    turno: string;
    horaInicio: string;
    horaFin: string;
    aula: string | null;
    aulaCodigo: string | null;
    docente: {
      nombre: string;
      apellido: string;
    };
  }[];
}
