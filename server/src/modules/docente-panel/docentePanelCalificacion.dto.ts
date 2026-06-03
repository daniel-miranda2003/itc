import { z } from "zod";

export const actividadIdParam = z.object({
  actividadId: z.string().uuid("ID de actividad inválido"),
});

export const paraleloIdParam = z.object({
  paraleloId: z.string().uuid("ID de paralelo inválido"),
});

export const registroCalificacionDto = z.object({
  estudianteId: z.string().uuid(),
  puntaje: z
    .number()
    .min(0, "El puntaje no puede ser negativo")
    .max(100, "El puntaje máximo es 100"),
  retroalimentacion: z.string().max(1000).optional(),
});

export const calificacionesBatchDto = z.object({
  registros: z
    .array(registroCalificacionDto)
    .min(1, "Debe haber al menos un registro"),
});

export const politicasUpdateDto = z.object({
  puntajeMinAprobacion: z
    .number()
    .min(0, "No puede ser negativo")
    .max(100, "Máximo 100"),
  asistenciaMinPct: z
    .number()
    .min(0, "No puede ser negativo")
    .max(100, "Máximo 100"),
});

export type RegistroCalificacionDto = z.infer<typeof registroCalificacionDto>;
export type CalificacionesBatchDto = z.infer<typeof calificacionesBatchDto>;
export type PoliticasUpdateDto = z.infer<typeof politicasUpdateDto>;
