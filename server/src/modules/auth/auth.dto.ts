import { z } from "zod";

export const loginDto = z.object({
  correo: z.string().email("Correo electrónico inválido"),
  contrasena: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export type LoginDto = z.infer<typeof loginDto>;
