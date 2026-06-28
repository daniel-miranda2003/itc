import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { backupService } from "@/modules/backups/services/backupService";

describe("backupService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should call GET /backups with query params", async () => {
      const mockResp = { data: { data: { backups: [{ id: "b1", nombre: "backup_full.dump" }], total: 1, page: 1, limit: 10, totalPages: 1 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await backupService.list({ search: "backup", sortField: "creadoEn", sortOrder: -1 });
      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining("/backups?"));
      expect(result).toEqual(mockResp);
    });
  });

  describe("create", () => {
    it("should call POST /backups with FULL tipo", async () => {
      const mockResp = { data: { data: { id: "b1", tipo: "FULL", estado: "IN_PROGRESS" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const result = await backupService.create("FULL");
      expect(apiClient.post).toHaveBeenCalledWith("/backups", { tipo: "FULL" });
      expect(result).toEqual(mockResp);
    });

    it("should call POST /backups with INCREMENTAL tipo", async () => {
      const mockResp = { data: { data: { id: "b2", tipo: "INCREMENTAL", estado: "IN_PROGRESS" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const result = await backupService.create("INCREMENTAL");
      expect(apiClient.post).toHaveBeenCalledWith("/backups", { tipo: "INCREMENTAL" });
      expect(result).toEqual(mockResp);
    });
  });

  describe("delete", () => {
    it("should call DELETE /backups/:id", async () => {
      (apiClient.delete as any).mockResolvedValue({});

      await backupService.delete("b1");
      expect(apiClient.delete).toHaveBeenCalledWith("/backups/b1");
    });
  });

  describe("bulkDelete", () => {
    it("should call DELETE /backups/bulk with ids", async () => {
      (apiClient.delete as any).mockResolvedValue({});

      await backupService.bulkDelete(["b1", "b2"]);
      expect(apiClient.delete).toHaveBeenCalledWith("/backups/bulk", { data: { ids: ["b1", "b2"] } });
    });
  });

  describe("retry", () => {
    it("should call POST /backups/:id/retry", async () => {
      const mockResp = { data: { data: { id: "b1", estado: "IN_PROGRESS" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const result = await backupService.retry("b1");
      expect(apiClient.post).toHaveBeenCalledWith("/backups/b1/retry");
      expect(result).toEqual(mockResp);
    });
  });

  describe("cleanup", () => {
    it("should call POST /backups/cleanup", async () => {
      (apiClient.post as any).mockResolvedValue({ data: { cleaned: 2 } });

      const result = await backupService.cleanup();
      expect(apiClient.post).toHaveBeenCalledWith("/backups/cleanup");
      expect(result.data.cleaned).toBe(2);
    });
  });
});
