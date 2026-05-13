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
      const success = await authService.login(email.value, password.value);
      if (success) {
        const authStore = useAuthStore();
        await authStore.fetchProfile();
        toast.add({
          severity: "success",
          summary: "Éxito",
          detail: "Inicio de sesión exitoso",
          life: 3000,
        });
        router.push("/inicio");
      } else {
        errorMessage.value = "Credenciales inválidas";
        toast.add({
          severity: "error",
          summary: "Error",
          detail: "Credenciales inválidas",
          life: 3000,
        });
      }
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "Ocurrió un error al iniciar sesión";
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
