import { z } from "zod";

export const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(val: string): boolean {
  return TIME_REGEX.test(val);
}

const optionalUuid = z.preprocess((val) => {
  const s = Array.isArray(val) ? val[0] : val;
  return s === "" || s === "undefined" || s === "null" || !s ? undefined : s;
}, z.string().uuid().optional());

export const horarioBodyDto = z
  .object({
    aulaId: z.string().uuid("aulaId inválido"),
    diaSemana: z.enum([
      "LUNES",
      "MARTES",
      "MIERCOLES",
      "JUEVES",
      "VIERNES",
      "SABADO",
      "DOMINGO",
    ]),
    horaInicio: z
      .string()
      .regex(TIME_REGEX, "horaInicio debe tener formato HH:MM"),
    horaFin: z.string().regex(TIME_REGEX, "horaFin debe tener formato HH:MM"),
  })
  .refine((d) => d.horaFin > d.horaInicio, {
    message: "horaFin debe ser posterior a horaInicio",
    path: ["horaFin"],
  });

export type HorarioBody = z.infer<typeof horarioBodyDto>;

export const disponibilidadQueryDto = z
  .object({
    diaSemana: z.preprocess(
      (val) => (Array.isArray(val) ? val[0] : val),
      z.enum([
        "LUNES",
        "MARTES",
        "MIERCOLES",
        "JUEVES",
        "VIERNES",
        "SABADO",
        "DOMINGO",
      ]),
    ),
    horaInicio: z.preprocess(
      (val) => (Array.isArray(val) ? val[0] : val),
      z.string().regex(TIME_REGEX, "horaInicio debe tener formato HH:MM"),
    ),
    horaFin: z.preprocess(
      (val) => (Array.isArray(val) ? val[0] : val),
      z.string().regex(TIME_REGEX, "horaFin debe tener formato HH:MM"),
    ),
    horarioId: optionalUuid,
    cursoId: optionalUuid,
  })
  .refine((d) => d.horaFin > d.horaInicio, {
    message: "horaFin debe ser posterior a horaInicio",
    path: ["horaFin"],
  });
