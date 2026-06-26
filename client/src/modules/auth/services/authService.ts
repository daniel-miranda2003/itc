import { apiClient } from "@/core/http/axios";
import type { LoginResponse, User } from "@/modules/auth/types";

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      "/auth/iniciar-sesion",
      {
        correo: email,
        contrasena: password,
      },
    );
    if (response.data.success) {
      return response.data;
    }
    throw new Error(response.data.message || "Credenciales inválidas");
  },
  verificarMfa: async (
    tokenTemporal: string,
    codigo: string,
  ): Promise<User> => {
    const response = await apiClient.post<LoginResponse>(
      "/auth/mfa/verificar",
      {
        tokenTemporal,
        codigo,
      },
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Código inválido");
  },
  reenviarCodigoMfa: async (tokenTemporal: string): Promise<void> => {
    await apiClient.post("/auth/mfa/reenviar", { tokenTemporal });
  },
  completarSetup: async (
    tokenTemporal: string,
    data: {
      contrasena?: string;
      activarMfa?: boolean;
    },
  ): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      "/auth/completar-setup",
      {
        tokenTemporal,
        ...data,
      },
    );
    if (response.data.success) {
      return response.data;
    }
    throw new Error(
      response.data.message || "Error al completar configuración",
    );
  },
  getEstadoMfa: async (): Promise<{
    habilitado: boolean;
    metodo: string | null;
    correo: string;
  }> => {
    const response = await apiClient.get("/auth/mfa/estado");
    return response.data.data;
  },
  enviarCodigoActivacionMfa: async (): Promise<void> => {
    await apiClient.post("/auth/mfa/enviar-codigo-activacion");
  },
  activarMfa: async (codigo: string): Promise<void> => {
    await apiClient.post("/auth/mfa/activar", { codigo });
  },
  desactivarMfa: async (codigo: string): Promise<void> => {
    await apiClient.post("/auth/mfa/desactivar", { codigo });
  },
  toggleMfa: async (contrasenaActual: string): Promise<void> => {
    await apiClient.post("/auth/mfa/toggle", { contrasenaActual });
  },
  cambiarPassword: async (
    contrasenaActual: string,
    contrasenaNueva: string,
  ): Promise<void> => {
    await apiClient.post("/auth/cambiar-password", {
      contrasenaActual,
      contrasenaNueva,
    });
  },
  checkAuth: async (): Promise<boolean> => {
    try {
      const response = await apiClient.get("/auth/perfil");
      return response.data.success;
    } catch {
      return false;
    }
  },
  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/cerrar-sesion");
    } catch (error) {
      console.error("Logout error:", error);
    }
  },
  refreshSession: async (): Promise<boolean> => {
    try {
      const response = await apiClient.post("/auth/actualizar-token");
      return response.data.success;
    } catch {
      return false;
    }
  },
};
