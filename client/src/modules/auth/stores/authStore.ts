import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { apiClient } from "@/core/http/axios";
import type { User } from "@/modules/auth/types/index";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(null);
  const isAuthenticated = ref(false);
  const isLoading = ref(false);
  const sessionInitialized = ref(false);

  const mfaPendiente = ref(false);
  const setupPendiente = ref(false);
  const tokenTemporal = ref<string | null>(null);

  const currentUser = computed(() => user.value);
  const isLoggedIn = computed(() => isAuthenticated.value);

  const fetchProfile = async (): Promise<boolean> => {
    if (isLoading.value) return isAuthenticated.value;
    isLoading.value = true;
    try {
      const response = await apiClient.get("/perfil");
      if (response.data.success) {
        user.value = response.data.data;
        isAuthenticated.value = true;
        return true;
      }
      user.value = null;
      isAuthenticated.value = false;
      return false;
    } catch {
      user.value = null;
      isAuthenticated.value = false;
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const setUser = (userData: User) => {
    user.value = userData;
    isAuthenticated.value = true;
  };

  const setMfaFlow = (
    tempToken: string,
    requiereMfa: boolean,
    requiereSetup: boolean,
  ) => {
    mfaPendiente.value = requiereMfa;
    setupPendiente.value = requiereSetup;
    tokenTemporal.value = tempToken;
  };

  const clearMfaFlow = () => {
    mfaPendiente.value = false;
    setupPendiente.value = false;
    tokenTemporal.value = null;
  };

  const logout = () => {
    user.value = null;
    isAuthenticated.value = false;
    sessionInitialized.value = false;
    clearMfaFlow();
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    sessionInitialized,
    mfaPendiente,
    setupPendiente,
    tokenTemporal,
    currentUser,
    isLoggedIn,
    fetchProfile,
    setUser,
    setMfaFlow,
    clearMfaFlow,
    logout,
  };
});
