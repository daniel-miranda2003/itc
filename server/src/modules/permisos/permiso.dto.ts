import { z } from "zod";

export const createPermisoDto = z.object({
  nombre: z.string().min(1, "El nombre del permiso es obligatorio"),
  descripcion: z.string().optional(),
  modulo: z.string().optional(),
});

export const updatePermisoDto = z.object({
  nombre: z
    .string()
    .min(1, "El nombre del permiso no puede estar vacío")
    .optional(),
  descripcion: z.string().optional(),
  modulo: z.string().optional(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreatePermisoDto = z.infer<typeof createPermisoDto>;
export type UpdatePermisoDto = z.infer<typeof updatePermisoDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
