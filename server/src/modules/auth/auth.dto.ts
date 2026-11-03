import { z } from "zod";

const passwordSchema = z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(128).regex(/[A-Z]/, "Debe contener al menos una mayúscula").regex(/[a-z]/, "Debe contener al menos una minúscula").regex(/[0-9]/, "Debe contener al menos un número");

export const loginDto = z.object({
  correo: z.string().email("Correo electrónico inválido"),
  contrasena: z.string().min(1, "La contraseña es requerida"),
});

export const verificarMfaDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
  codigo: z.string().length(6, "El código debe tener 6 dígitos").regex(/^\d{6}$/, "Formato de código inválido"),
});

export const activarMfaDto = z.object({
  codigo: z.string().length(6, "El código debe tener 6 dígitos").regex(/^\d{6}$/, "Formato de código inválido"),
});

export const cambiarPasswordDto = z.object({
  contrasenaActual: z.string().min(1, "La contraseña actual es requerida"),
  contrasenaNueva: passwordSchema,
});

export const setupInicialDto = z.object({
  contrasenaNueva: passwordSchema,
  activarMfa: z.boolean().default(false),
});

export const toggleMfaDto = z.object({
  contrasenaActual: z.string().min(1, "La contraseña actual es requerida"),
});

export const desactivarMfaDto = z.object({
  contrasenaActual: z.string().min(1, "La contraseña actual es requerida"),
});

export const reenviarCodigoDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
});

export const forgotPasswordCheckEmailDto = z.object({
  correo: z.string().email("Correo electrónico inválido"),
});

export const forgotPasswordSendCodeDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
});

export const forgotPasswordVerifyCodeDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
  codigo: z.string().length(6, "El código debe tener 6 dígitos").regex(/^\d{6}$/, "Formato de código inválido"),
});

export const forgotPasswordResetDto = z.object({
  tokenTemporal: z.string().min(1, "Token requerido"),
  contrasenaNueva: passwordSchema,
});

export type LoginDto = z.infer<typeof loginDto>;
export type VerificarMfaDto = z.infer<typeof verificarMfaDto>;
export type ActivarMfaDto = z.infer<typeof activarMfaDto>;
export type CambiarPasswordDto = z.infer<typeof cambiarPasswordDto>;
export type SetupInicialDto = z.infer<typeof setupInicialDto>;
export type ToggleMfaDto = z.infer<typeof toggleMfaDto>;
export type ForgotPasswordCheckEmailDto = z.infer<typeof forgotPasswordCheckEmailDto>;
export type ForgotPasswordSendCodeDto = z.infer<typeof forgotPasswordSendCodeDto>;
export type ForgotPasswordVerifyCodeDto = z.infer<typeof forgotPasswordVerifyCodeDto>;
export type ForgotPasswordResetDto = z.infer<typeof forgotPasswordResetDto>;
