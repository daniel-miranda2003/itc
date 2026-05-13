import { ref } from "vue";
import type { Rol } from "../types";
import { rolService } from "../services/rolService";

export const useRoles = () => {
  const roles = ref<Rol[]>([]);
  const loading = ref(false);

  const fetchRoles = async () => {
    loading.value = true;
    try {
      const response = await rolService.getAll();
      roles.value = response.data.data;
    } catch (error) {
      console.error("Error fetching roles", error);
    } finally {
      loading.value = false;
    }
  };

  return {
    roles,
    loading,
    fetchRoles,
  };
};
