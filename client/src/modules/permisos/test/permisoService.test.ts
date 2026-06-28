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
import { permisoService } from "@/modules/permisos/services/permisoService";

describe("permisoService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should call GET /permisos with query params", async () => {
      const mockResp = { data: { data: { permisos: [{ id: "p1", nombre: "USUARIOS_LEER" }], total: 1, page: 1, limit: 10, totalPages: 1 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await permisoService.list({ page: 1, limit: 10, search: "usuarios", estado: true });
      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining("/permisos?"));
      expect(result).toEqual(mockResp);
    });
  });

  describe("getAll", () => {
    it("should call GET /permisos without pagination", async () => {
      const mockResp = { data: { data: [{ id: "p1", nombre: "USUARIOS_LEER" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await permisoService.getAll({ estado: true });
      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining("/permisos?"));
      expect(result).toEqual(mockResp);
    });
  });

  describe("create", () => {
    it("should call POST /permisos", async () => {
      const mockResp = { data: { data: { id: "p1", nombre: "NUEVO_PERMISO" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const payload = { nombre: "nuevo_permiso", descripcion: "Test", modulo: "USUARIOS", estado: true };
      const result = await permisoService.create(payload);
      expect(apiClient.post).toHaveBeenCalledWith("/permisos", payload);
      expect(result).toEqual(mockResp);
    });
  });

  describe("update", () => {
    it("should call PUT /permisos/:id", async () => {
      const mockResp = { data: { data: { id: "p1", nombre: "UPDATED" } } };
      (apiClient.put as any).mockResolvedValue(mockResp);

      const result = await permisoService.update("p1", { nombre: "updated" });
      expect(apiClient.put).toHaveBeenCalledWith("/permisos/p1", { nombre: "updated" });
      expect(result).toEqual(mockResp);
    });
  });

  describe("delete", () => {
    it("should call DELETE /permisos/:id", async () => {
      (apiClient.delete as any).mockResolvedValue({});

      await permisoService.delete("p1");
      expect(apiClient.delete).toHaveBeenCalledWith("/permisos/p1");
    });
  });

  describe("bulkDisable", () => {
    it("should call PATCH /permisos with ids", async () => {
      (apiClient.patch as any).mockResolvedValue({});

      await permisoService.bulkDisable(["p1", "p2"]);
      expect(apiClient.patch).toHaveBeenCalledWith("/permisos", { ids: ["p1", "p2"] });
    });
  });
});
