import { ref, computed } from "vue";
import { perfilService } from "@/modules/perfil/services/perfilService";
import { useToast } from "primevue/usetoast";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import type {
  UserDevice,
  ChangePasswordRequest,
  UpdateProfileRequest,
} from "@/modules/perfil/types/index";

export function usePerfilModule() {
  const toast = useToast();
  const authStore = useAuthStore();
  const devices = ref<UserDevice[]>([]);
  const loading = ref(false);
  const profile = computed(() => authStore.currentUser as any);

  const avatarUrl = computed(() => {
    if (!authStore.currentUser?.nombreUsuario) return "";
    const initials = authStore.currentUser.nombreUsuario
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      initials,
    )}&background=random&color=fff&size=256`;
  });

  const userPermissions = computed(() => {
    return (authStore.currentUser as any)?.rol?.permisos || [];
  });

  const fetchProfile = async () => {
    loading.value = true;
    try {
      await authStore.fetchProfile();
    } finally {
      loading.value = false;
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await perfilService.getDevices();
      devices.value = response.data;
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar dispositivos",
        life: 3000,
      });
    }
  };

  const updateProfile = async (data: UpdateProfileRequest) => {
    try {
      const response = await perfilService.updateProfile(data);
      authStore.setUser(response.data);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Perfil actualizado correctamente",
        life: 3000,
      });
      return true;
    } catch (error: any) {
      const detail =
        error.response?.data?.message || "Error al actualizar perfil";
      toast.add({
        severity: "error",
        summary: "Error",
        detail,
        life: 3000,
      });
      return false;
    }
  };

  const updateProfileImage = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("imagen", file);
      const response = await perfilService.uploadImage(formData);
      authStore.setUser(response.data);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Foto de perfil actualizada correctamente",
        life: 3000,
      });
      return true;
    } catch (error: any) {
      const detail =
        error.response?.data?.message || "Error al actualizar foto de perfil";
      toast.add({
        severity: "error",
        summary: "Error",
        detail,
        life: 3000,
      });
      return false;
    }
  };

  const changePassword = async (data: ChangePasswordRequest) => {
    try {
      await perfilService.changePassword(data);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Contraseña cambiada correctamente",
        life: 3000,
      });
      return true;
    } catch (error: any) {
      const detail =
        error.response?.data?.message || "Error al cambiar contraseña";
      toast.add({
        severity: "error",
        summary: "Error",
        detail,
        life: 3000,
      });
      return false;
    }
  };

  const getBrowserIcon = (browser: string) => {
    const browserLower = browser.toLowerCase();
    if (browserLower.includes("chrome")) return "Chrome";
    if (browserLower.includes("firefox")) return "Firefox";
    if (browserLower.includes("safari")) return "Safari";
    if (browserLower.includes("edge")) return "Edge";
    return "Navegador";
  };

  const getOSIcon = (os: string) => {
    const osLower = os.toLowerCase();
    if (osLower.includes("windows")) return "Windows";
    if (osLower.includes("mac")) return "Apple";
    if (osLower.includes("linux")) return "Linux";
    if (osLower.includes("android")) return "Smartphone";
    if (osLower.includes("ios")) return "Smartphone";
    return "Monitor";
  };

  return {
    profile,
    devices,
    loading,
    avatarUrl,
    userPermissions,
    fetchProfile,
    fetchDevices,
    updateProfile,
    updateProfileImage,
    changePassword,
    getBrowserIcon,
    getOSIcon,
  };
}
