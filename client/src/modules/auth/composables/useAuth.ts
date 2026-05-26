import { ref } from "vue";
import { authService } from "@/modules/auth/services/authService";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { useAuthStore } from "@/modules/auth/stores/authStore";

export function useAuth() {
  const router = useRouter();
  const toast = useToast();
  const email = ref("");
  const password = ref("");
  const isLoading = ref(false);
  const errorMessage = ref("");
  const rememberMe = ref(false);

  const handleLogin = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const userData = await authService.login(email.value, password.value);
      const authStore = useAuthStore();
      authStore.setUser(userData);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Inicio de sesión exitoso",
        life: 3000,
      });
      if (userData.tipo === "docente") {
        router.push("/docente-panel/inicio");
      } else {
        router.push("/inicio");
      }
    } catch (error: any) {
      const msg =
        error.response?.data?.message || error.message || "Ocurrió un error al iniciar sesión";
      errorMessage.value = msg;
      toast.add({
        severity: "error",
        summary: "Error",
        detail: msg,
        life: 3000,
      });
    } finally {
      isLoading.value = false;
    }
  };

  return {
    email,
    password,
    isLoading,
    errorMessage,
    rememberMe,
    handleLogin,
  };
}
