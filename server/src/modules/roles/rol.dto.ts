import { z } from "zod";

export const createRolDto = z.object({
  nombre: z.string().min(1, "El nombre del rol es obligatorio"),
  estado: z.boolean().optional(),
  permisos: z.array(z.string()).optional(),
});

export const updateRolDto = z.object({
  nombre: z
    .string()
    .min(1, "El nombre del rol no puede estar vacío")
    .optional(),
  estado: z.boolean().optional(),
  permisos: z.array(z.string()).optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreateRolDto = z.infer<typeof createRolDto>;
export type UpdateRolDto = z.infer<typeof updateRolDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
