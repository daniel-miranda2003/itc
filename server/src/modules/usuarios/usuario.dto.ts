import { z } from "zod";

export const createUsuarioDto = z.object({
  correo: z.string().email("Correo electrónico inválido"),
  nombreUsuario: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres"),
  rolId: z.string().uuid("ID de rol inválido"),
});

export const updateUsuarioDto = z.object({
  correo: z.string().email("Correo electrónico inválido").optional(),
  nombreUsuario: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .optional(),
  rolId: z.string().uuid("ID de rol inválido").optional(),
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un usuario"),
});

export type CreateUsuarioDto = z.infer<typeof createUsuarioDto>;
export type UpdateUsuarioDto = z.infer<typeof updateUsuarioDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
