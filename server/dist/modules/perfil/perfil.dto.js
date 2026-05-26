import { z } from "zod";
export const updateProfileDto = z.object({
    nombreUsuario: z.string().min(1).optional(),
    correo: z.string().email().optional(),
});
export const cambiarPasswordDto = z.object({
    currentPassword: z.string().min(1, "La contraseña actual es obligatoria"),
    newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
});
