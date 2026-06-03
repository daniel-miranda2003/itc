import { z } from "zod";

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

export const paraleloIdParam = z.object({
  paraleloId: z.string().uuid("ID de paralelo inválido"),
});

export const actividadIdParam = z.object({
  id: z.string().uuid("ID de actividad inválido"),
});

export type CreateActividadDto = z.infer<typeof createActividadDto>;
export type UpdateActividadDto = z.infer<typeof updateActividadDto>;
