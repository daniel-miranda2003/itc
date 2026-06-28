import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { auditoriaService } from "@/features/auditoria/services/auditoriaService";

describe("auditoriaService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listar", () => {
    it("should call GET /auditoria with filters and unwrap data", async () => {
      const mockResp = {
        data: {
          data: {
            eventos: [{ id: "evt-1", metodo: "POST", accion: "Creación", ip: "192.168.1.1" }],
            total: 1,
            page: 1,
            limit: 50,
            totalPages: 1,
          },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await auditoriaService.listar({ metodo: "POST", page: 1 });
      expect(apiClient.get).toHaveBeenCalledWith("/auditoria", {
        params: { metodo: "POST", page: 1 },
      });
      expect(result.eventos).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it("should work without filters", async () => {
      const mockResp = { data: { data: { eventos: [], total: 0, page: 1, limit: 50, totalPages: 0 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await auditoriaService.listar();
      expect(apiClient.get).toHaveBeenCalledWith("/auditoria", {
        params: {},
      });
      expect(result.eventos).toHaveLength(0);
    });
  });

  describe("obtenerPorId", () => {
    it("should call GET /auditoria/:id and return event", async () => {
      const mockResp = {
        data: {
          data: { id: "evt-1", metodo: "GET", accion: "Consulta", ip: "192.168.1.1" },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await auditoriaService.obtenerPorId("evt-1");
      expect(apiClient.get).toHaveBeenCalledWith("/auditoria/evt-1");
      expect(result).toEqual(mockResp.data.data);
    });

    it("should return null when event not found", async () => {
      const mockResp = { data: { data: null } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await auditoriaService.obtenerPorId("nonexistent");
      expect(result).toBeNull();
    });
  });
});
