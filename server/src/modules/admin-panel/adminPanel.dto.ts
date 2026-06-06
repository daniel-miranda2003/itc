import { z } from "zod";

export const paraleloIdParam = z.object({
  paraleloId: z.string().uuid("ID de paralelo inválido"),
});

export const actividadIdParam = z.object({
  actividadId: z.string().uuid("ID de actividad inválido"),
});

export const actividadIdRouteParam = z.object({
  id: z.string().uuid("ID de actividad inválido"),
});

export const createActividadDto = z.object({
  titulo: z.string().min(1, "El título es obligatorio").max(100, "Máximo 100 caracteres"),
  descripcion: z.string().max(500).optional(),
  tipo: z.enum(["EXAMEN", "PRACTICA", "TAREA", "PROYECTO", "OTRO"]).default("OTRO"),
  pesoPct: z.number().min(0).max(100).optional(),
  fechaEntrega: z.string().optional(),
});

export const updateActividadDto = z.object({
  titulo: z.string().min(1).max(100).optional(),
  descripcion: z.string().max(500).optional().nullable(),
  tipo: z.enum(["EXAMEN", "PRACTICA", "TAREA", "PROYECTO", "OTRO"]).optional(),
  pesoPct: z.number().min(0).max(100).optional().nullable(),
  fechaEntrega: z.string().optional().nullable(),
  publicada: z.boolean().optional(),
  estado: z.boolean().optional(),
});

export const asistenciaQueryDto = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha debe tener formato YYYY-MM-DD"),
});

export const registroAsistenciaDto = z.object({
  estudianteId: z.string().uuid(),
  estadoAsistencia: z.enum(["PRESENTE", "AUSENTE", "LICENCIA", "TARDE"]),
  justificacion: z.string().max(500).optional(),
});

export const asistenciasBatchDto = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha debe tener formato YYYY-MM-DD"),
  registros: z.array(registroAsistenciaDto).min(1, "Debe haber al menos un registro"),
});

export const registroCalificacionDto = z.object({
  estudianteId: z.string().uuid(),
  puntaje: z.number().min(0, "El puntaje no puede ser negativo").max(100, "El puntaje máximo es 100"),
  retroalimentacion: z.string().max(1000).optional(),
});

export const calificacionesBatchDto = z.object({
  registros: z.array(registroCalificacionDto).min(1, "Debe haber al menos un registro"),
});

export const politicasUpdateDto = z.object({
  puntajeMinAprobacion: z.number().min(0, "No puede ser negativo").max(100, "Máximo 100"),
  asistenciaMinPct: z.number().min(0, "No puede ser negativo").max(100, "Máximo 100"),
});

export type CreateActividadDto = z.infer<typeof createActividadDto>;
export type UpdateActividadDto = z.infer<typeof updateActividadDto>;
export type AsistenciasBatchDto = z.infer<typeof asistenciasBatchDto>;
export type CalificacionesBatchDto = z.infer<typeof calificacionesBatchDto>;
export type PoliticasUpdateDto = z.infer<typeof politicasUpdateDto>;
