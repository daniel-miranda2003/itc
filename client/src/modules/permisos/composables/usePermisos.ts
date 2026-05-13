import { ref } from "vue";
import type { Permiso } from "@/modules/permisos/types";
import { permisoService } from "@/modules/permisos/services/permisoService";

export const usePermisos = () => {
  const permisos = ref<Permiso[]>([]);
  const loading = ref(false);

  const fetchPermisos = async () => {
    loading.value = true;
    try {
      const response = await permisoService.getAll();
      permisos.value = response.data.data;
    } catch (error) {
      console.error("Error fetching permisos", error);
    } finally {
      loading.value = false;
    }
  };

  return {
    permisos,
    loading,
    fetchPermisos,
  };
};
