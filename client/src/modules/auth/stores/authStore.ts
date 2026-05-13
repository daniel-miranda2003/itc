import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { apiClient } from "@/core/http/axios";
import type { User } from "../types";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(null);
  const isAuthenticated = ref(false);
  const isLoading = ref(false);
  const sessionInitialized = ref(false);

  const currentUser = computed(() => user.value);
  const isLoggedIn = computed(() => isAuthenticated.value);

  const fetchProfile = async (): Promise<boolean> => {
    if (isLoading.value) return isAuthenticated.value;
    
    isLoading.value = true;
    try {
      const response = await apiClient.get("/auth/profile");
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

  const logout = () => {
    user.value = null;
    isAuthenticated.value = false;
    sessionInitialized.value = false;
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    sessionInitialized,
    currentUser,
    isLoggedIn,
    fetchProfile,
    setUser,
    logout,
  };
});

