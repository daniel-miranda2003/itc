import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { authService } from "@/modules/auth/services/authService";

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("login", () => {
    it("should return login response on success", async () => {
      const mockResponse = {
        data: {
          success: true,
          message: "Inicio de sesión exitoso",
          data: {
            id: "1",
            correo: "admin@test.com",
            nombreUsuario: "admin",
            rol: { nombre: "ADMINISTRADOR" },
            tipo: "usuario",
          },
        },
      };

      (apiClient.post as any).mockResolvedValue(mockResponse);

      const result = await authService.login("admin@test.com", "Admin123");

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith("/auth/iniciar-sesion", {
        correo: "admin@test.com",
        contrasena: "Admin123",
      });
    });

    it("should throw on login failure", async () => {
      (apiClient.post as any).mockResolvedValue({
        data: {
          success: false,
          message: "Credenciales incorrectas",
        },
      });

      await expect(
        authService.login("admin@test.com", "wrong"),
      ).rejects.toThrow("Credenciales incorrectas");
    });

    it("should throw on network error", async () => {
      (apiClient.post as any).mockRejectedValue(new Error("Network error"));

      await expect(
        authService.login("admin@test.com", "Admin123"),
      ).rejects.toThrow("Network error");
    });
  });

  describe("logout", () => {
    it("should call logout endpoint", async () => {
      (apiClient.post as any).mockResolvedValue({ data: { success: true } });

      await authService.logout();

      expect(apiClient.post).toHaveBeenCalledWith("/auth/cerrar-sesion");
    });

    it("should not throw on logout error", async () => {
      (apiClient.post as any).mockRejectedValue(new Error("Network error"));

      await expect(authService.logout()).resolves.not.toThrow();
    });
  });

  describe("checkAuth", () => {
    it("should return true when authenticated", async () => {
      (apiClient.get as any).mockResolvedValue({
        data: { success: true },
      });

      const result = await authService.checkAuth();

      expect(result).toBe(true);
    });

    it("should return false when not authenticated", async () => {
      (apiClient.get as any).mockResolvedValue({
        data: { success: false },
      });

      const result = await authService.checkAuth();

      expect(result).toBe(false);
    });

    it("should return false on error", async () => {
      (apiClient.get as any).mockRejectedValue(new Error("Network error"));

      const result = await authService.checkAuth();

      expect(result).toBe(false);
    });
  });

  describe("verificarMfa", () => {
    it("should verify MFA code successfully", async () => {
      const mockUser = {
        id: "1",
        correo: "admin@test.com",
        nombreUsuario: "admin",
      };

      (apiClient.post as any).mockResolvedValue({
        data: { success: true, data: mockUser },
      });

      const result = await authService.verificarMfa("token", "123456");

      expect(result).toEqual(mockUser);
      expect(apiClient.post).toHaveBeenCalledWith("/auth/mfa/verificar", {
        tokenTemporal: "token",
        codigo: "123456",
      });
    });

    it("should throw on invalid MFA code", async () => {
      (apiClient.post as any).mockResolvedValue({
        data: { success: false, message: "Código incorrecto" },
      });

      await expect(authService.verificarMfa("token", "000000")).rejects.toThrow(
        "Código incorrecto",
      );
    });
  });

  describe("refreshSession", () => {
    it("should refresh session successfully", async () => {
      (apiClient.post as any).mockResolvedValue({
        data: { success: true },
      });

      const result = await authService.refreshSession();

      expect(result).toBe(true);
      expect(apiClient.post).toHaveBeenCalledWith("/auth/actualizar-token");
    });

    it("should return false on refresh failure", async () => {
      (apiClient.post as any).mockRejectedValue(new Error("Error"));

      const result = await authService.refreshSession();

      expect(result).toBe(false);
    });
  });

  describe("cambiarPassword", () => {
    it("should change password successfully", async () => {
      (apiClient.post as any).mockResolvedValue({
        data: { success: true },
      });

      await authService.cambiarPassword("OldPass1", "NewPass1");

      expect(apiClient.post).toHaveBeenCalledWith("/auth/cambiar-password", {
        contrasenaActual: "OldPass1",
        contrasenaNueva: "NewPass1",
      });
    });
  });

  describe("getEstadoMfa", () => {
    it("should return MFA status", async () => {
      const mfaStatus = {
        habilitado: true,
        metodo: "CORREO",
        correo: "admin@test.com",
      };

      (apiClient.get as any).mockResolvedValue({
        data: { data: mfaStatus },
      });

      const result = await authService.getEstadoMfa();

      expect(result).toEqual(mfaStatus);
      expect(apiClient.get).toHaveBeenCalledWith("/auth/mfa/estado");
    });
  });

  describe("completarSetup", () => {
    it("should complete setup successfully", async () => {
      const mockResponse = {
        data: { success: true, data: { id: "1" } },
      };

      (apiClient.post as any).mockResolvedValue(mockResponse);

      const result = await authService.completarSetup("token", {
        contrasenaNueva: "NewPass1",
        activarMfa: false,
      });

      expect(result).toEqual(mockResponse.data);
    });

    it("should throw on setup failure", async () => {
      (apiClient.post as any).mockResolvedValue({
        data: { success: false, message: "Token inválido" },
      });

      await expect(
        authService.completarSetup("bad-token", {
          contrasenaNueva: "NewPass1",
        }),
      ).rejects.toThrow("Token inválido");
    });
  });
});
