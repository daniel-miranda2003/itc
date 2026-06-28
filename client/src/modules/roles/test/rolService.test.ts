import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { rolService } from "@/modules/roles/services/rolService";

describe("rolService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should call GET /roles with query params", async () => {
      const mockResp = { data: { data: [{ id: "r1", nombre: "ADMIN" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await rolService.list({ search: "admin", estado: true });
      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining("/roles?"));
      expect(result).toEqual(mockResp);
    });
  });

  describe("getAll", () => {
    it("should call GET /roles without params", async () => {
      const mockResp = { data: { data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await rolService.getAll();
      expect(apiClient.get).toHaveBeenCalledWith("/roles");
      expect(result).toEqual(mockResp);
    });
  });

  describe("create", () => {
    it("should call POST /roles", async () => {
      const mockResp = { data: { data: { id: "r1", nombre: "NUEVO_ROL" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const payload = { nombre: "nuevo_rol", estado: true, permisos: ["p1"] };
      const result = await rolService.create(payload);
      expect(apiClient.post).toHaveBeenCalledWith("/roles", payload);
      expect(result).toEqual(mockResp);
    });
  });

  describe("update", () => {
    it("should call PUT /roles/:id", async () => {
      const mockResp = { data: { data: { id: "r1", nombre: "UPDATED" } } };
      (apiClient.put as any).mockResolvedValue(mockResp);

      const result = await rolService.update("r1", { nombre: "updated" });
      expect(apiClient.put).toHaveBeenCalledWith("/roles/r1", { nombre: "updated" });
      expect(result).toEqual(mockResp);
    });
  });

  describe("delete", () => {
    it("should call DELETE /roles/:id", async () => {
      (apiClient.delete as any).mockResolvedValue({});

      await rolService.delete("r1");
      expect(apiClient.delete).toHaveBeenCalledWith("/roles/r1");
    });
  });

  describe("bulkDisable", () => {
    it("should call PATCH /roles with ids", async () => {
      (apiClient.patch as any).mockResolvedValue({});

      await rolService.bulkDisable(["r1", "r2"]);
      expect(apiClient.patch).toHaveBeenCalledWith("/roles", { ids: ["r1", "r2"] });
    });
  });
});
