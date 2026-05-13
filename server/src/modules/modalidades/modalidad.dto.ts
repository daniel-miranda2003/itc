import { z } from "zod";

export const createModalidadDto = z.object({
  nombre: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(50, "Máximo 50 caracteres"),
  duracionMeses: z
    .number({ message: "La duración es obligatoria" })
    .int("Debe ser un número entero")
    .positive("Debe ser un número positivo"),
});

export const updateModalidadDto = z.object({
  nombre: z.string().min(1).max(50).optional(),
  duracionMeses: z.number().int().positive().optional(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreateModalidadDto = z.infer<typeof createModalidadDto>;
export type UpdateModalidadDto = z.infer<typeof updateModalidadDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
