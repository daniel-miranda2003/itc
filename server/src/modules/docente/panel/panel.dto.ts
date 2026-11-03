import { z } from "zod";

export const paraleloIdParam = z.object({
  paraleloId: z.string().uuid("ID de paralelo inválido"),
});

export const estudianteEnParaleloParams = z.object({
  paraleloId: z.string().uuid("ID de paralelo inválido"),
  estudianteId: z.string().uuid("ID de estudiante inválido"),
});

export type ParaleloIdParam = z.infer<typeof paraleloIdParam>;
export type EstudianteEnParaleloParams = z.infer<
  typeof estudianteEnParaleloParams
>;
