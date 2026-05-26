import { z } from "zod";

const timeString = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato inválido (HH:MM)");

export const createHorarioDto = z
  .object({
    aulaId: z.string().uuid("Aula inválida"),
    diaSemana: z.enum([
      "LUNES",
      "MARTES",
      "MIERCOLES",
      "JUEVES",
      "VIERNES",
      "SABADO",
      "DOMINGO",
    ]),
    horaInicio: timeString,
    horaFin: timeString,
  })
  .refine((data) => data.horaFin > data.horaInicio, {
    message: "La hora de fin debe ser posterior a la de inicio",
    path: ["horaFin"],
  });

export const updateHorarioDto = z
  .object({
    id: z.string().uuid().optional(),
    aulaId: z.string().uuid("Aula inválida"),
    diaSemana: z.enum([
      "LUNES",
      "MARTES",
      "MIERCOLES",
      "JUEVES",
      "VIERNES",
      "SABADO",
      "DOMINGO",
    ]),
    horaInicio: timeString,
    horaFin: timeString,
  })
  .refine((data) => data.horaFin > data.horaInicio, {
    message: "La hora de fin debe ser posterior a la de inicio",
    path: ["horaFin"],
  });

export const createPoliticaDto = z.object({
  puntajeMinAprobacion: z.coerce.number().min(0).max(100),
  asistenciaMinPct: z.coerce.number().min(0).max(100),
});

export const createParaleloDto = z.object({
  id: z.string().uuid().optional(),
  codigo: z
    .string()
    .min(1)
    .max(10)
    .transform((val) => val.toUpperCase()),
  nombre: z.string().min(1).max(100),
  turno: z.string().min(1).max(50),
  capacidadMaxima: z.coerce.number().min(1).max(1000).optional(),
  docenteId: z.string().uuid("Docente inválido"),
  horarios: z.array(createHorarioDto).optional().default([]),
});

export const createCursoDto = z
  .object({
    nombre: z.string().min(2).max(100),
    descripcion: z.string().optional(),
    costo: z.coerce.number().min(0, "El costo no puede ser negativo"),
    fechaInicio: z.coerce.date(),
    fechaFin: z.coerce.date(),
    modalidadId: z.string().uuid(),
    programaId: z.string().uuid(),
    periodoId: z.string().uuid(),
    paralelos: z
      .array(createParaleloDto)
      .min(1, "Debe agregar al menos un paralelo"),
    politicaCalificacion: createPoliticaDto,
  })
  .refine((data) => data.fechaFin > data.fechaInicio, {
    message: "La fecha de fin debe ser posterior a la de inicio",
    path: ["fechaFin"],
  })
  .refine(
    (data) => {
      const minFin = new Date(data.fechaInicio);
      minFin.setMonth(minFin.getMonth() + 1);
      return data.fechaFin >= minFin;
    },
    {
      message: "El curso debe durar al menos 1 mes",
      path: ["fechaFin"],
    },
  )
  .refine(
    (data) => {
      const codigos = data.paralelos.map((p) => p.codigo);
      return new Set(codigos).size === codigos.length;
    },
    {
      message: "Los códigos de paralelo deben ser únicos",
      path: ["paralelos"],
    },
  );

export const updateParaleloDto = z.object({
  id: z.string().uuid().optional(),
  codigo: z.string().min(1).max(10).optional(),
  nombre: z.string().min(1).max(100).optional(),
  turno: z.string().min(1).max(50).optional(),
  capacidadMaxima: z.coerce.number().min(1).max(1000).optional(),
  docenteId: z.string().uuid("Docente inválido").optional().nullable(),
  estado: z.boolean().optional(),
  horarios: z.array(updateHorarioDto).optional(),
});

export const updateCursoDto = z
  .object({
    nombre: z.string().min(2).max(100).optional(),
    descripcion: z.string().optional(),
    costo: z.coerce
      .number()
      .min(0, "El costo no puede ser negativo")
      .optional(),
    fechaInicio: z.coerce.date().optional(),
    fechaFin: z.coerce.date().optional(),
    modalidadId: z.string().uuid().optional(),
    programaId: z.string().uuid().optional(),
    periodoId: z.string().uuid().optional(),
    estado: z.boolean().optional(),
    paralelos: z.array(updateParaleloDto).optional(),
    politicaCalificacion: createPoliticaDto.optional(),
  })
  .refine(
    (data) =>
      data.fechaFin === undefined ||
      data.fechaInicio === undefined ||
      data.fechaFin > data.fechaInicio,
    {
      message: "La fecha de fin debe ser posterior a la de inicio",
      path: ["fechaFin"],
    },
  )
  .refine(
    (data) => {
      if (data.fechaInicio && data.fechaFin) {
        const minFin = new Date(data.fechaInicio);
        minFin.setMonth(minFin.getMonth() + 1);
        return data.fechaFin >= minFin;
      }
      return true;
    },
    {
      message: "El curso debe durar al menos 1 mes",
      path: ["fechaFin"],
    },
  );

export type CreateCursoDto = z.infer<typeof createCursoDto>;
export type UpdateCursoDto = z.infer<typeof updateCursoDto>;
export type CreateParaleloDto = z.infer<typeof createParaleloDto>;
export type UpdateParaleloDto = z.infer<typeof updateParaleloDto>;
