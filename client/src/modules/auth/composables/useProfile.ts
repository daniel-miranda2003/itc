import { computed } from "vue";
import { useAuthStore } from "@/modules/auth/stores/authStore";

export function useProfile() {
  const authStore = useAuthStore();

  const fetchProfile = async () => {
    return await authStore.fetchProfile();
  };

  return {
    user: computed(() => authStore.currentUser),
    isLoading: computed(() => authStore.isLoading),
    fetchProfile,
  };
}
