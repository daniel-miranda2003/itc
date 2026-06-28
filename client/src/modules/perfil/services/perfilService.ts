import { apiClient } from "@/core/http/axios";
import type {
  UserProfile,
  UserDevice,
  ChangePasswordRequest,
  UpdateProfileRequest,
} from "@/modules/perfil/types/index";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export const perfilService = {
  getProfile: async (): Promise<ApiResponse<UserProfile>> => {
    const response = await apiClient.get("/perfil");
    return response.data;
  },
  updateProfile: async (
    data: UpdateProfileRequest,
  ): Promise<ApiResponse<UserProfile>> => {
    const response = await apiClient.patch("/perfil", data);
    return response.data;
  },
  uploadImage: async (
    formData: FormData,
  ): Promise<ApiResponse<UserProfile>> => {
    const response = await apiClient.patch("/perfil/imagen", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  changePassword: async (
    data: ChangePasswordRequest,
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.post("/perfil/cambiar-password", data);
    return response.data;
  },
  getDevices: async (): Promise<ApiResponse<UserDevice[]>> => {
    const response = await apiClient.get("/perfil/dispositivos");
    return response.data;
  },
};
