import { z } from "zod";

export const createFeriadoAcademicoDto = z.object({
  mes: z
    .number()
    .int()
    .min(1, "Mes inválido")
    .max(12, "Mes inválido"),
  dia: z
    .number()
    .int()
    .min(1, "Día inválido")
    .max(31, "Día inválido"),
  nombre: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(120, "Máximo 120 caracteres"),
});

export const updateFeriadoAcademicoDto = z.object({
  mes: z.number().int().min(1).max(12).optional(),
  dia: z.number().int().min(1).max(31).optional(),
  nombre: z.string().min(1).max(120).optional(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreateFeriadoAcademicoDto = z.infer<typeof createFeriadoAcademicoDto>;
export type UpdateFeriadoAcademicoDto = z.infer<typeof updateFeriadoAcademicoDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
