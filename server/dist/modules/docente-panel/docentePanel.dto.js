import { z } from "zod";
export const paraleloIdParam = z.object({
    paraleloId: z.string().uuid("ID de paralelo inválido"),
});
