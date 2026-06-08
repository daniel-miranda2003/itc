import { z } from "zod";
import { validarCiBoliviano } from "@/utils/validarCiBoliviano";

export const createContactoDto = z.object({
  nombreCompleto: z.string().min(1).max(120),
  relacion: z.string().min(1).max(60),
  telefono: z.string().regex(/^\d{7,15}$/, "Teléfono inválido"),
});

export const createEstudianteMatriculaDto = z.object({
  apellido: z.string().min(1).max(100),
  segundoApellido: z.string().min(1).max(100),
  nombre: z.string().min(1).max(100),
  ci: z
    .string()
    .min(4, "CI debe tener al menos 4 dígitos")
    .max(15)
    .refine(
      (val) => {
        const result = validarCiBoliviano(val);
        if (!result.valido) return false;
        return true;
      },
      { message: "CI no válido" },
    ),
  correo: z.string().email("Correo electrónico no válido").max(120),
  telefono: z.string().regex(/^\d{7,10}$/, "Teléfono inválido (7-10 dígitos)"),
  genero: z.enum(["MASCULINO", "FEMENINO", "OTRO"]),
  fechaNacimiento: z.coerce
    .date()
    .max(new Date(), "Fecha de nacimiento no puede ser futura"),
  lugarNacimiento: z.string().max(200).optional(),
  imagen: z.string().max(255).optional(),
});

export const createMatriculaDto = z.object({
  estudianteId: z.string().uuid("Estudiante inválido").optional(),
  estudiante: createEstudianteMatriculaDto.optional(),
  contactos: z.array(createContactoDto).optional(),
  paraleloId: z.string().uuid("Paralelo inválido"),
  tipoPago: z.enum(["CONTADO", "MENSUAL"]),
}).superRefine((data, ctx) => {
  if (!data.estudianteId && (!data.contactos || data.contactos.length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Debe agregar al menos un contacto de emergencia",
      path: ["contactos"],
    });
  }
});

export const updateMatriculaDto = z.object({
  paraleloId: z.string().uuid("Paralelo inválido").optional(),
  tipoPago: z.enum(["CONTADO", "MENSUAL"]).optional(),
  estado: z.boolean().optional(),
});

export type CreateMatriculaDto = z.infer<typeof createMatriculaDto>;
export type UpdateMatriculaDto = z.infer<typeof updateMatriculaDto>;
export type CreateEstudianteMatriculaDto = z.infer<
  typeof createEstudianteMatriculaDto
>;
export type CreateContactoDto = z.infer<typeof createContactoDto>;
