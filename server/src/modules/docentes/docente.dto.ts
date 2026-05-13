import { z } from "zod";

const minDate = new Date();
minDate.setFullYear(minDate.getFullYear() - 18);

export const createDocenteDto = z.object({
  ci: z.string().min(1, "La cédula de identidad es requerida"),
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  segundoApellido: z.string().optional(),
  correo: z.string().email("Correo electrónico inválido"),
  telefono: z.string().regex(/^\d+$/, "El teléfono solo debe contener números"),
  genero: z.enum(["MASCULINO", "FEMENINO", "OTRO"]),
  fechaNacimiento: z.preprocess((arg) => {
    if (typeof arg == "string" || arg instanceof Date) return new Date(arg);
    return arg;
  }, z.date().max(minDate, "El docente debe ser mayor de 18 años").nullable()),
  lugarNacimiento: z.string().optional(),
  especialidad: z.string().optional(),
  gradoAcademico: z.string().optional(),
});

export const updateDocenteDto = createDocenteDto.partial().extend({
  estado: z.boolean().optional(),
});

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un docente"),
});

export type CreateDocenteDto = z.infer<typeof createDocenteDto>;
export type UpdateDocenteDto = z.infer<typeof updateDocenteDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
