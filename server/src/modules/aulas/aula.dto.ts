import { z } from "zod";

export const createAulaDto = z.object({
  codigo: z
    .string()
    .min(1, "El código es obligatorio")
    .max(30, "Máximo 30 caracteres"),
  nombre: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  ubicacion: z.string().max(120, "Máximo 120 caracteres").optional(),
  capacidad: z.number().int().positive("Debe ser un número positivo").optional(),
});

export const updateAulaDto = z.object({
  codigo: z.string().min(1).max(30).optional(),
  nombre: z.string().min(1).max(100).optional(),
  ubicacion: z.string().max(120).optional().nullable(),
  capacidad: z.number().int().positive().optional().nullable(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreateAulaDto = z.infer<typeof createAulaDto>;
export type UpdateAulaDto = z.infer<typeof updateAulaDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
