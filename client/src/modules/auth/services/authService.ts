import { apiClient } from "@/core/http/axios";
import type { LoginResponse, User } from "../types";

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    const response = await apiClient.post<LoginResponse>("/auth/iniciar-sesion", {
      correo: email,
      contrasena: password,
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.message || "Credenciales inválidas");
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
