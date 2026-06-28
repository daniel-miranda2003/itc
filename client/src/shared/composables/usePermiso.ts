import { computed } from "vue";
import { useAuthStore } from "@/modules/auth/stores/authStore";

export function usePermiso() {
  const authStore = useAuthStore();

  const userPermisos = computed(() => {
    if (authStore.currentUser?.permisos && Array.isArray(authStore.currentUser.permisos)) {
      return authStore.currentUser.permisos;
    }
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

  function can(permiso: string): boolean {
    if (isAdministrador.value) return true;
    return userPermisos.value.includes(permiso);
  }

  const esSoloLectura = computed(() => {
    if (isAdministrador.value) return false;
    return (modulo: string) => {
      const tieneAlgunPermisoEscritura = userPermisos.value.some(
        (p) => p.startsWith(modulo + ":") && !p.endsWith(":listar") && !p.endsWith(":ver"),
      );
      return !tieneAlgunPermisoEscritura;
    };
  });

  return {
    userPermisos,
    isAdministrador,
    tiene,
    can,
    esSoloLectura,
  };
}
