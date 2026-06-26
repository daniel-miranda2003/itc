import { z } from "zod";

export const createBackupDto = z.object({
  tipo: z.enum(["FULL", "INCREMENTAL"]),
});

export const listBackupDto = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  search: z.string().optional(),
  sortField: z.string().optional(),
  sortOrder: z.coerce.number().optional(),
});

export type CreateBackupDto = z.infer<typeof createBackupDto>;
