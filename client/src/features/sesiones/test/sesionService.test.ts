import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { sesionService } from "@/features/sesiones/services/sesionService";

describe("sesionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listar", () => {
    it("should call GET /sesiones with filters and unwrap data", async () => {
      const mockResp = {
        data: {
          data: {
            sesiones: [{ id: "ses-1", usuarioId: "user-1", ip: "192.168.1.1", iniciadaEn: new Date().toISOString(), finalizadaEn: null }],
            total: 1,
            page: 1,
            limit: 20,
            totalPages: 1,
          },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await sesionService.listar({ page: 1, limit: 20 });
      expect(apiClient.get).toHaveBeenCalledWith("/sesiones", {
        params: { page: 1, limit: 20 },
      });
      expect(result.sesiones).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it("should work without filters", async () => {
      const mockResp = { data: { data: { sesiones: [], total: 0, page: 1, limit: 50, totalPages: 0 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await sesionService.listar();
      expect(apiClient.get).toHaveBeenCalledWith("/sesiones", { params: {} });
      expect(result.sesiones).toHaveLength(0);
    });
  });

  describe("listarActivas", () => {
    it("should call GET /sesiones/activas", async () => {
      const mockResp = {
        data: {
          data: [
            { id: "ses-1", usuarioId: "user-1", ip: "192.168.1.1", iniciadaEn: new Date().toISOString(), finalizadaEn: null },
          ],
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await sesionService.listarActivas();
      expect(apiClient.get).toHaveBeenCalledWith("/sesiones/activas");
      expect(result).toHaveLength(1);
    });
  });

  describe("obtenerPorId", () => {
    it("should call GET /sesiones/:id", async () => {
      const mockResp = { data: { data: { id: "ses-1", ip: "192.168.1.1" } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await sesionService.obtenerPorId("ses-1");
      expect(apiClient.get).toHaveBeenCalledWith("/sesiones/ses-1");
      expect(result).toEqual(mockResp.data.data);
    });

    it("should return null when not found", async () => {
      (apiClient.get as any).mockResolvedValue({ data: { data: null } });

      const result = await sesionService.obtenerPorId("nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("finalizarSesion", () => {
    it("should call POST /sesiones/:id/finalizar", async () => {
      (apiClient.post as any).mockResolvedValue({});

      await sesionService.finalizarSesion("ses-1");
      expect(apiClient.post).toHaveBeenCalledWith("/sesiones/ses-1/finalizar");
    });
  });
});
