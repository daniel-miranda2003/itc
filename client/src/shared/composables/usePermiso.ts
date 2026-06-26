import { computed } from "vue";
import { useAuthStore } from "@/modules/auth/stores/authStore";

export function usePermiso() {
  const authStore = useAuthStore();

  const userPermisos = computed(() => {
    const permisos = authStore.currentUser?.rol?.permisos;
    if (!Array.isArray(permisos)) return [];
    return permisos.map((p: any) => p.nombre as string);
  });

  const isAdministrador = computed(
    () => authStore.currentUser?.rol?.nombre === "ADMINISTRADOR",
  );

  function tiene(...permisos: string[]): boolean {
    if (isAdministrador.value) return true;
    if (!permisos || permisos.length === 0) return true;
    return permisos.some((p) => userPermisos.value.includes(p));
  }

  const esSoloLectura = computed(() => {
    if (isAdministrador.value) return false;
    return (modulo: string) => {
      const tieneAlgunPermisoEscritura = userPermisos.value.some(
        (p) => p.startsWith(modulo + "_") && p !== modulo + "_LEER",
      );
      return !tieneAlgunPermisoEscritura;
    };
  });

  return {
    userPermisos,
    isAdministrador,
    tiene,
    esSoloLectura,
  };
}
