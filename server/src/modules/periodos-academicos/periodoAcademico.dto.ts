import { z } from "zod";

export const createPeriodoAcademicoDto = z
  .object({
    nombre: z
      .string()
      .min(1, "El nombre es obligatorio")
      .max(80, "Máximo 80 caracteres"),
    fechaInicio: z.coerce.date({ message: "La fecha de inicio es obligatoria" }),
    fechaFin: z.coerce.date({ message: "La fecha de fin es obligatoria" }),
  })
  .refine((d) => d.fechaFin > d.fechaInicio, {
    message: "La fecha de fin debe ser posterior a la fecha de inicio",
    path: ["fechaFin"],
  });

export const updatePeriodoAcademicoDto = z
  .object({
    nombre: z.string().min(1).max(80).optional(),
    fechaInicio: z.coerce.date().optional(),
    fechaFin: z.coerce.date().optional(),
    estado: z.boolean().optional(),
  })
  .refine(
    (d) => {
      if (d.fechaInicio && d.fechaFin) return d.fechaFin > d.fechaInicio;
      return true;
    },
    {
      message: "La fecha de fin debe ser posterior a la fecha de inicio",
      path: ["fechaFin"],
    },
  );

export const bulkDisableDto = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Debe seleccionar al menos un registro"),
});

export type CreatePeriodoAcademicoDto = z.infer<typeof createPeriodoAcademicoDto>;
export type UpdatePeriodoAcademicoDto = z.infer<typeof updatePeriodoAcademicoDto>;
export type BulkDisableDto = z.infer<typeof bulkDisableDto>;
