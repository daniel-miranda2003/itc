<script setup lang="ts">
import { ref, computed } from "vue";
import { useAuth } from "@/modules/auth/composables/useAuth";
import InputText from "primevue/inputtext";
import InputOtp from "primevue/inputotp";
import Password from "primevue/password";
import Button from "primevue/button";
import Card from "primevue/card";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import Checkbox from "primevue/checkbox";
import ToggleSwitch from "primevue/toggleswitch";
import { Mail, Lock, ShieldCheck, KeyRound } from "lucide-vue-next";
import { usePasswordValidation } from "@/shared/composables/usePasswordValidation";
import PasswordStrength from "@/shared/components/PasswordStrength.vue";

const {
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
  forgotCodigo,
  forgotNewPassword,
  forgotConfirmPassword,
  handleForgotPasswordCheckEmail,
  handleForgotPasswordVerifyCode,
  handleForgotPasswordReset,
  handleForgotPasswordResendCode,
  goToLogin,
  goToForgotPassword,
} = useAuth();

const setupPasswordRules = usePasswordValidation(setupPassword);
const forgotPasswordRules = usePasswordValidation(forgotNewPassword);

const emailTouched = ref(false);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmailInvalid = computed(
  () =>
    emailTouched.value &&
    email.value.length > 0 &&
    !emailRegex.test(email.value),
);
</script>

<template>
  <div class="login-page">
    <div class="login-bg-pattern"></div>

    <Card class="login-card">
      <template v-if="step === 'login'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-6">
            <img src="/images/logos/logo-dark-itc.webp" alt="ITC Logo" class="h-20 w-auto object-contain dark:hidden" />
            <img src="/images/logos/logo-light-itc.webp" alt="ITC Logo" class="h-20 w-auto object-contain hidden dark:block" />
          </div>
          <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Bienvenido de nuevo</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Ingresa a tu cuenta para continuar</p>
        </div>
      </template>
      <template v-if="step === 'login'" #content>
        <form @submit.prevent="handleLogin" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex flex-col gap-2">
            <label for="email" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Correo electrónico</label>
            <IconField iconPosition="left">
              <InputIcon class="flex items-center">
                <Mail :size="18" :class="isEmailInvalid ? 'text-red-500' : 'text-gray-400'" />
              </InputIcon>
              <InputText id="email" v-model="email" type="email" placeholder="Ingresa tu correo electrónico" required class="w-full" :class="{ 'border-red-500 focus:border-red-500 focus:ring-red-500': isEmailInvalid }" @blur="emailTouched = true" :pt="{ root: { class: 'pl-10' } }" />
            </IconField>
            <small v-if="isEmailInvalid" class="text-red-500 dark:text-red-400 ml-1">El formato del correo electrónico no es correcto</small>
          </div>
          <div class="flex flex-col gap-2">
            <label for="password" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Contraseña</label>
            <IconField iconPosition="left">
              <InputIcon class="flex items-center z-10">
                <Lock :size="18" class="text-gray-400" />
              </InputIcon>
              <Password id="password" v-model="password" :feedback="false" toggleMask placeholder="Ingresa tu contraseña" required class="w-full" inputClass="w-full pl-10" :pt="{ root: { class: 'w-full' }, input: { root: { class: 'w-full pl-10' } } }" />
            </IconField>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 ml-1">
              <Checkbox v-model="rememberMe" inputId="rememberMe" binary />
              <label for="rememberMe" class="text-sm font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none">Recuérdame</label>
            </div>
            <a href="#" class="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-bold underline underline-offset-4 decoration-primary-300/50 hover:decoration-primary-500 transition-colors" @click.prevent="goToForgotPassword">¿Olvidaste tu contraseña?</a>
          </div>
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50 mt-2">{{ errorMessage }}</div>
          <Button type="submit" :loading="isLoading" label="Iniciar Sesión" class="w-full mt-2 !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" />
        </form>
      </template>

      <template v-if="step === 'mfa'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center">
              <ShieldCheck class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Verificación en dos pasos</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Ingresa el código de 6 dígitos que enviamos a tu correo</p>
        </div>
      </template>
      <template v-if="step === 'mfa'" #content>
        <form @submit.prevent="handleVerificarMfa" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex justify-center">
            <InputOtp v-model="mfaCodigo" :length="6" integerOnly class="!gap-3" :pt="{ root: { class: 'flex justify-center' }, input: { class: '!w-12 !h-14 !text-2xl !font-black !text-center !rounded-xl !border-2 !border-gray-200 dark:!border-gray-700 !bg-gray-50 dark:!bg-[#1a1a1a] focus:!border-primary-500 dark:focus:!border-primary-400' } }" />
          </div>
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50">{{ errorMessage }}</div>
          <div class="flex flex-col gap-2">
            <Button type="submit" :loading="isLoading" label="Verificar" class="w-full !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" />
            <Button type="button" :loading="reenviando" label="Reenviar código" variant="text" class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm !underline underline-offset-2 hover:!text-gray-700 dark:hover:!text-gray-300 !border-none" @click="handleReenviarCodigo" />
          </div>
        </form>
      </template>

      <template v-if="step === 'setup'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center">
              <ShieldCheck class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Configura tu cuenta</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Completa la configuración de tu cuenta para continuar</p>
        </div>
      </template>
      <template v-if="step === 'setup'" #content>
        <form @submit.prevent="handleCompletarSetup" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex flex-col gap-2">
            <label for="setupPassword" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Nueva contraseña</label>
            <Password id="setupPassword" v-model="setupPassword" :feedback="false" toggleMask placeholder="Escribe tu nueva contraseña" class="w-full" inputClass="w-full" :pt="{ root: { class: 'w-full' }, input: { root: { class: 'w-full' } } }" />
            <PasswordStrength v-if="setupPassword.length > 0" :rules="setupPasswordRules.rules.value" />
          </div>
          <div class="flex items-center gap-3 bg-gray-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-gray-100 dark:border-white/5">
            <ToggleSwitch v-model="activarMfaSetup" :pt="{ root: { class: '!w-10 !h-6' }, slider: { class: '!rounded-full' } }" />
            <div>
              <label class="text-sm font-bold text-gray-900 dark:text-white cursor-pointer">Activar verificación en dos pasos</label>
              <p class="text-xs text-gray-500 dark:text-gray-400">Recibirás un código por correo cada vez que inicies sesión</p>
            </div>
          </div>
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50">{{ errorMessage }}</div>
          <Button type="submit" :loading="isLoading" label="Completar configuración" class="w-full mt-2 !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" :disabled="!setupPasswordRules.isValid.value" />
        </form>
      </template>

      <template v-if="step === 'forgot-email'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center">
              <KeyRound class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Recuperar contraseña</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Ingresa el correo asociado a tu cuenta</p>
        </div>
      </template>
      <template v-if="step === 'forgot-email'" #content>
        <form @submit.prevent="handleForgotPasswordCheckEmail" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex flex-col gap-2">
            <label for="forgotEmail" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Correo electrónico</label>
            <IconField iconPosition="left">
              <InputIcon class="flex items-center">
                <Mail :size="18" class="text-gray-400" />
              </InputIcon>
              <InputText id="forgotEmail" v-model="forgotEmail" type="email" placeholder="Ingresa tu correo electrónico" required class="w-full" :pt="{ root: { class: 'pl-10' } }" />
            </IconField>
          </div>
          <div v-if="errorMessage" class="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-3 rounded-lg text-sm font-semibold text-center border border-blue-200 dark:border-blue-800/50">{{ errorMessage }}</div>
          <div class="flex flex-col gap-2">
            <Button type="submit" :loading="isLoading" label="Enviar código de recuperación" class="w-full !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" />
            <Button type="button" label="Volver al inicio de sesión" variant="text" class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm hover:!text-gray-700 dark:hover:!text-gray-300 !border-none" @click="goToLogin" />
          </div>
        </form>
      </template>

      <template v-if="step === 'forgot-code'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center">
              <KeyRound class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Código de verificación</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Ingresa el código de 6 dígitos enviado a tu correo</p>
        </div>
      </template>
      <template v-if="step === 'forgot-code'" #content>
        <form @submit.prevent="handleForgotPasswordVerifyCode" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex justify-center">
            <InputOtp v-model="forgotCodigo" :length="6" integerOnly class="!gap-3" :pt="{ root: { class: 'flex justify-center' }, input: { class: '!w-12 !h-14 !text-2xl !font-black !text-center !rounded-xl !border-2 !border-gray-200 dark:!border-gray-700 !bg-gray-50 dark:!bg-[#1a1a1a] focus:!border-primary-500 dark:focus:!border-primary-400' } }" />
          </div>
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50">{{ errorMessage }}</div>
          <div class="flex flex-col gap-2">
            <Button type="submit" :loading="isLoading" label="Verificar código" class="w-full !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" />
            <Button type="button" :loading="reenviando" label="Reenviar código" variant="text" class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm !underline underline-offset-2 hover:!text-gray-700 dark:hover:!text-gray-300 !border-none" @click="handleForgotPasswordResendCode" />
            <Button type="button" label="Volver al inicio de sesión" variant="text" class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm hover:!text-gray-700 dark:hover:!text-gray-300 !border-none" @click="goToLogin" />
          </div>
        </form>
      </template>

      <template v-if="step === 'forgot-reset'" #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center">
              <KeyRound class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <h1 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0">Nueva contraseña</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Crea una nueva contraseña para tu cuenta</p>
        </div>
      </template>
      <template v-if="step === 'forgot-reset'" #content>
        <form @submit.prevent="handleForgotPasswordReset" class="flex flex-col gap-6 mt-4 px-2">
          <div class="flex flex-col gap-2">
            <label for="forgotNewPassword" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Nueva contraseña</label>
            <Password id="forgotNewPassword" v-model="forgotNewPassword" :feedback="false" toggleMask placeholder="Ingresa tu nueva contraseña" required class="w-full" inputClass="w-full" :pt="{ root: { class: 'w-full' }, input: { root: { class: 'w-full' } } }" />
            <PasswordStrength v-if="forgotNewPassword.length > 0" :rules="forgotPasswordRules.rules.value" />
          </div>
          <div class="flex flex-col gap-2">
            <label for="forgotConfirmPassword" class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Confirmar contraseña</label>
            <Password id="forgotConfirmPassword" v-model="forgotConfirmPassword" :feedback="false" toggleMask placeholder="Confirma tu nueva contraseña" required class="w-full" inputClass="w-full" :pt="{ root: { class: 'w-full' }, input: { root: { class: 'w-full' } } }" />
            <small v-if="forgotConfirmPassword && forgotNewPassword !== forgotConfirmPassword" class="text-red-500 dark:text-red-400 ml-1">Las contraseñas no coinciden</small>
          </div>
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50">{{ errorMessage }}</div>
          <div class="flex flex-col gap-2">
            <Button type="submit" :loading="isLoading" label="Restablecer contraseña" class="w-full mt-2 !py-3 !text-base !font-black !shadow-lg !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl" :disabled="forgotNewPassword !== forgotConfirmPassword || !forgotPasswordRules.isValid.value" />
            <Button type="button" label="Volver al inicio de sesión" variant="text" class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm hover:!text-gray-700 dark:hover:!text-gray-300 !border-none" @click="goToLogin" />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<style scoped>
:deep(.p-password) { width: 100%; }
:deep(.p-password-input) { width: 100%; }
</style>

<style>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  overflow: hidden;
  background: var(--color-background-primary);
}

.login-bg-pattern {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 80% 50% at 50% -20%, var(--color-primary-100), transparent),
    radial-gradient(ellipse 60% 40% at 80% 100%, var(--color-primary-50), transparent);
}
.dark .login-bg-pattern {
  background:
    radial-gradient(ellipse 80% 50% at 50% -20%, rgba(36, 59, 83, 0.4), transparent),
    radial-gradient(ellipse 60% 40% at 80% 100%, rgba(16, 42, 67, 0.3), transparent);
}

.login-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 420px;
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--color-border-tertiary);
  background: var(--color-background-primary);
  box-shadow:
    0 1px 3px 0 rgb(0 0 0 / 0.04),
    0 4px 6px -1px rgb(0 0 0 / 0.06),
    0 20px 25px -5px rgb(0 0 0 / 0.05);
}
.dark .login-card {
  box-shadow:
    0 1px 3px 0 rgb(0 0 0 / 0.2),
    0 4px 6px -1px rgb(0 0 0 / 0.3),
    0 20px 25px -5px rgb(0 0 0 / 0.4);
}

.login-card,
.login-card *,
.login-card *::before,
.login-card *::after {
  transition: none !important;
  animation: none !important;
}
</style>
