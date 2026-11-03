import { ref } from "vue";
import { authService } from "@/modules/auth/services/authService";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { getStartRoute } from "@/modules/auth/utils/startRoute";
import { usePasswordValidation } from "@/shared/composables/usePasswordValidation";

export function useAuth() {
  const router = useRouter();
  const toast = useToast();
  const email = ref("");
  const password = ref("");
  const isLoading = ref(false);
  const errorMessage = ref("");
  const rememberMe = ref(false);

  const step = ref<"login" | "mfa" | "setup" | "forgot-email" | "forgot-code" | "forgot-reset">("login");
  const mfaCodigo = ref("");
  const setupPassword = ref("");
  const setupPasswordRules = usePasswordValidation(setupPassword);
  const activarMfaSetup = ref(false);
  const reenviando = ref(false);

  const forgotEmail = ref("");
  const forgotToken = ref("");
  const forgotNombre = ref("");
  const forgotCodigo = ref("");
  const forgotNewPassword = ref("");
  const forgotConfirmPassword = ref("");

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
    if (!setupPasswordRules.isValid.value) {
      errorMessage.value = "La nueva contraseña no cumple los requisitos";
      return;
    }
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const authStore = useAuthStore();
      const response = await authService.completarSetup(
        authStore.tokenTemporal!,
        {
          contrasenaNueva: setupPassword.value,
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

  const handleForgotPasswordCheckEmail = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const result = await authService.forgotPasswordCheckEmail(forgotEmail.value);
      if (result.existe && result.tokenTemporal) {
        forgotToken.value = result.tokenTemporal;
        forgotNombre.value = result.nombre || "";
        step.value = "forgot-code";
        forgotCodigo.value = "";
        await authService.forgotPasswordSendCode(forgotToken.value);
        toast.add({
          severity: "success",
          summary: "Código enviado",
          detail: "Hemos enviado un código de recuperación a tu correo",
          life: 3000,
        });
      } else {
        errorMessage.value = "Si el correo está registrado, recibirás un código";
      }
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Ocurrió un error al verificar el correo";
      errorMessage.value = msg;
    } finally {
      isLoading.value = false;
    }
  };

  const handleForgotPasswordVerifyCode = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      const result = await authService.forgotPasswordVerifyCode(
        forgotToken.value,
        forgotCodigo.value,
      );
      forgotToken.value = result.tokenTemporal;
      step.value = "forgot-reset";
      forgotNewPassword.value = "";
      forgotConfirmPassword.value = "";
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Código inválido";
      errorMessage.value = msg;
      forgotCodigo.value = "";
    } finally {
      isLoading.value = false;
    }
  };

  const handleForgotPasswordReset = async () => {
    try {
      isLoading.value = true;
      errorMessage.value = "";
      if (forgotNewPassword.value !== forgotConfirmPassword.value) {
        errorMessage.value = "Las contraseñas no coinciden";
        return;
      }
      await authService.forgotPasswordReset(
        forgotToken.value,
        forgotNewPassword.value,
      );
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Contraseña actualizada. Inicia sesión con tu nueva contraseña",
        life: 4000,
      });
      goToLogin();
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Error al restablecer la contraseña";
      errorMessage.value = msg;
    } finally {
      isLoading.value = false;
    }
  };

  const handleForgotPasswordResendCode = async () => {
    try {
      reenviando.value = true;
      await authService.forgotPasswordSendCode(forgotToken.value);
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

  const goToLogin = () => {
    step.value = "login";
    errorMessage.value = "";
    forgotEmail.value = "";
    forgotToken.value = "";
    forgotNombre.value = "";
    forgotCodigo.value = "";
    forgotNewPassword.value = "";
    forgotConfirmPassword.value = "";
  };

  const goToForgotPassword = () => {
    step.value = "forgot-email";
    errorMessage.value = "";
    forgotEmail.value = "";
  };

  const redirectUser = (tipo: string) => {
    if (tipo === "docente") {
      router.push("/docente/inicio");
      return;
    }

    const authStore = useAuthStore();
    const user = authStore.currentUser;
    router.push(getStartRoute(user?.permisos, user?.rol?.nombre));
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
    forgotEmail,
    forgotNombre,
    forgotCodigo,
    forgotNewPassword,
    forgotConfirmPassword,
    handleForgotPasswordCheckEmail,
    handleForgotPasswordVerifyCode,
    handleForgotPasswordReset,
    handleForgotPasswordResendCode,
    goToLogin,
    goToForgotPassword,
  };
}
