import { z } from "zod";

export const updateProfileDto = z.object({
  nombreUsuario: z.string().min(1).optional(),
  correo: z.string().email().optional(),
});

export const updateDocenteProfileDto = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
  apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres").optional(),
  segundoApellido: z.string().optional(),
  ci: z.string().min(1, "La cédula de identidad es requerida").optional(),
  fechaNacimiento: z.preprocess((arg) => {
    if (typeof arg == "string" || arg instanceof Date) return new Date(arg);
    return arg;
  }, z.date().nullable().optional()),
  lugarNacimiento: z.string().optional(),
  telefono: z.string().optional(),
  genero: z.enum(["MASCULINO", "FEMENINO", "OTRO"]).optional(),
  especialidad: z.string().optional(),
  gradoAcademico: z.string().optional(),
  correo: z.string().email().optional(),
});

export const cambiarPasswordDto = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es obligatoria"),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
});

export type UpdateProfileDto = z.infer<typeof updateProfileDto>;
export type UpdateDocenteProfileDto = z.infer<typeof updateDocenteProfileDto>;
export type CambiarPasswordDto = z.infer<typeof cambiarPasswordDto>;
