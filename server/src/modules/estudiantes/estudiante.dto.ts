import { z } from "zod";
import { validarCiBoliviano } from "@/utils/validarCiBoliviano";

export const createEstudianteDto = z.object({
  apellido: z.string().min(1).max(100),
  segundoApellido: z.string().min(1).max(100),
  nombre: z.string().min(1).max(100),
  ci: z.string().min(4, "CI debe tener al menos 4 dígitos").max(15).refine((val) => {
    const result = validarCiBoliviano(val);
    if (!result.valido) return false;
    return true;
  }, { message: "CI no válido" }),
  correo: z.string().email("Correo electrónico no válido").max(120),
  telefono: z.string().regex(/^\d{7,10}$/, "Teléfono inválido (7-10 dígitos)"),
  genero: z.enum(["MASCULINO", "FEMENINO", "OTRO"]),
  fechaNacimiento: z.coerce.date().max(new Date(), "Fecha de nacimiento no puede ser futura"),
  lugarNacimiento: z.string().max(200).optional(),
  imagen: z.string().max(255).optional(),
});

export const updateEstudianteDto = z.object({
  apellido: z.string().min(1).max(100).optional(),
  segundoApellido: z.string().min(1).max(100).optional(),
  nombre: z.string().min(1).max(100).optional(),
  ci: z.string().max(15).optional().refine((val) => {
    if (!val) return true;
    const result = validarCiBoliviano(val);
    if (!result.valido) return false;
    return true;
  }, { message: "CI no válido según formato boliviano" }),
  correo: z.string().email("Correo electrónico no válido").max(120).optional(),
  telefono: z.string().regex(/^\d{7,10}$/, "Teléfono inválido (7-10 dígitos)").optional(),
  genero: z.enum(["MASCULINO", "FEMENINO", "OTRO"]).optional(),
  fechaNacimiento: z.coerce.date().optional(),
  lugarNacimiento: z.string().max(200).optional(),
  imagen: z.string().max(255).optional(),
  estado: z.boolean().optional(),
  appHabilitada: z.boolean().optional(),
});

export const createContactoEstudianteDto = z.object({
  nombreCompleto: z.string().min(1).max(120),
  relacion: z.string().min(1).max(60),
  telefono: z.string().regex(/^\d{7,15}$/, "Teléfono inválido"),
});

export const updateContactoEstudianteDto = z.object({
  nombreCompleto: z.string().min(1).max(120).optional(),
  relacion: z.string().min(1).max(60).optional(),
  telefono: z.string().regex(/^\d{7,15}$/, "Teléfono inválido").optional(),
});

export type CreateEstudianteDto = z.infer<typeof createEstudianteDto>;
export type UpdateEstudianteDto = z.infer<typeof updateEstudianteDto>;
export type CreateContactoEstudianteDto = z.infer<typeof createContactoEstudianteDto>;
export type UpdateContactoEstudianteDto = z.infer<typeof updateContactoEstudianteDto>;