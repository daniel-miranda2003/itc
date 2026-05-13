import { z } from "zod";

export const createProgramaDto = z.object({
  codigo: z
    .string()
    .min(1, "El código es obligatorio")
    .max(30, "Máximo 30 caracteres"),
  nombre: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(120, "Máximo 120 caracteres"),
});

export const updateProgramaDto = z.object({
  codigo: z.string().min(1).max(30).optional(),
  nombre: z.string().min(1).max(120).optional(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreateProgramaDto = z.infer<typeof createProgramaDto>;
export type UpdateProgramaDto = z.infer<typeof updateProgramaDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
