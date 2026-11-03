import { z } from "zod";

export const mobileLoginDto = z.object({
  appUsuario: z.string().min(1, "El usuario es requerido").max(60),
  contrasena: z.string().min(1, "La contraseña es requerida"),
});

export type MobileLoginDto = z.infer<typeof mobileLoginDto>;

export const cambiarContrasenaDto = z.object({
  contrasenaActual: z.string().min(1, "La contraseña actual es requerida"),
  contrasenaNueva: z
    .string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
});

export type CambiarContrasenaDto = z.infer<typeof cambiarContrasenaDto>;

export const verificarMfaDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
  codigo: z
    .string()
    .length(6, "El código debe tener 6 dígitos")
    .regex(/^\d{6}$/, "Formato de código inválido"),
});

export type VerificarMfaDto = z.infer<typeof verificarMfaDto>;

export const reenviarCodigoMfaDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
});

export type ReenviarCodigoMfaDto = z.infer<typeof reenviarCodigoMfaDto>;

export const toggleMfaDto = z.object({
  contrasenaActual: z.string().min(1, "La contraseña actual es requerida"),
});

export type ToggleMfaDto = z.infer<typeof toggleMfaDto>;

export const activarMfaDto = z.object({
  codigo: z
    .string()
    .length(6, "El código debe tener 6 dígitos")
    .regex(/^\d{6}$/, "Formato de código inválido"),
});

export type ActivarMfaDto = z.infer<typeof activarMfaDto>;

export const recuperarCredencialesDto = z.object({
  correo: z.string().email("El correo electrónico no es válido"),
});

export type RecuperarCredencialesDto = z.infer<typeof recuperarCredencialesDto>;
