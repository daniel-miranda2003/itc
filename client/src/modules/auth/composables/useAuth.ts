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

  const step = ref<"login" | "mfa" | "setup">("login");
  const mfaCodigo = ref("");
  const setupPassword = ref("");
  const activarMfaSetup = ref(false);
  const reenviando = ref(false);

  const handleLogin = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const authStore = useAuthStore();
      const response = await authService.login(email.value, password.value);

      if (response.requiereMfa || response.requiereSetup) {
        authStore.setMfaFlow(
          response.tokenTemporal!,
          !!response.requiereMfa,
          !!response.requiereSetup,
        );
        if (response.requiereMfa) {
          step.value = "mfa";
          mfaCodigo.value = "";
        } else if (response.requiereSetup) {
          step.value = "setup";
          setupPassword.value = "";
          activarMfaSetup.value = false;
        }
        return;
      }

      authStore.setUser(response.data);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Inicio de sesión exitoso",
        life: 3000,
      });
      redirectUser(response.data.tipo);
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Ocurrió un error al iniciar sesión";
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

  const handleVerificarMfa = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const authStore = useAuthStore();
      const userData = await authService.verificarMfa(
        authStore.tokenTemporal!,
        mfaCodigo.value,
      );
      authStore.clearMfaFlow();
      authStore.setUser(userData);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Inicio de sesión exitoso",
        life: 3000,
      });
      redirectUser(userData.tipo);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || error.message || "Código inválido";
      errorMessage.value = msg;
      mfaCodigo.value = "";
    } finally {
      isLoading.value = false;
    }
  };

  const handleReenviarCodigo = async () => {
    try {
      reenviando.value = true;
      const authStore = useAuthStore();
      await authService.reenviarCodigoMfa(authStore.tokenTemporal!);
      toast.add({
        severity: "success",
        summary: "Enviado",
        detail: "Se ha enviado un nuevo código a tu correo",
        life: 3000,
      });
    } catch (error: any) {
      const msg = error.response?.data?.message || "Error al reenviar código";
      toast.add({
        severity: "error",
        summary: "Error",
        detail: msg,
        life: 3000,
      });
    } finally {
      reenviando.value = false;
    }
  };

  const handleCompletarSetup = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const authStore = useAuthStore();
      const response = await authService.completarSetup(
        authStore.tokenTemporal!,
        {
          contrasena: setupPassword.value || undefined,
          activarMfa: activarMfaSetup.value,
        },
      );

      if (response.requiereMfa) {
        step.value = "mfa";
        mfaCodigo.value = "";
        return;
      }

      authStore.clearMfaFlow();
      authStore.setUser(response.data);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Configuración completada",
        life: 3000,
      });
      redirectUser(response.data.tipo);
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Error al completar configuración";
      errorMessage.value = msg;
    } finally {
      isLoading.value = false;
    }
  };

  const redirectUser = (tipo: string) => {
    if (tipo === "docente") {
      router.push("/docente-panel/inicio");
    } else {
      router.push("/inicio");
    }
  };

  return {
    email,
    password,
    isLoading,
    errorMessage,
    rememberMe,
    step,
    mfaCodigo,
    setupPassword,
    activarMfaSetup,
    reenviando,
    handleLogin,
    handleVerificarMfa,
    handleReenviarCodigo,
    handleCompletarSetup,
  };
}
