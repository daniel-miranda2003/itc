<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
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
import { Mail, Lock, ShieldCheck } from "lucide-vue-next";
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
} = useAuth();

const setupPasswordRules = usePasswordValidation(setupPassword);

const emailTouched = ref(false);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmailInvalid = computed(
  () =>
    emailTouched.value &&
    email.value.length > 0 &&
    !emailRegex.test(email.value),
);

const pathData = [
  "M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875",
  "M-358 -213C-358 -213 -290 192 174 319C638 446 706 851 706 851",
  "M-336 -237C-336 -237 -268 168 196 295C660 422 728 827 728 827",
  "M-314 -261C-314 -261 -246 144 218 271C682 398 750 803 750 803",
  "M-292 -285C-292 -285 -224 120 240 247C704 374 772 779 772 779",
  "M-270 -309C-270 -309 -202 96 262 223C726 350 794 755 794 755",
  "M-248 -333C-248 -333 -180 72 284 199C748 326 816 731 816 731",
  "M-226 -357C-226 -357 -158 48 306 175C770 302 838 707 838 707",
  "M-204 -381C-204 -381 -136 24 328 151C792 278 860 683 860 683",
  "M-182 -405C-182 -405 -114 0 350 127C814 254 882 659 882 659",
  "M-160 -429C-160 -429 -92 -24 372 103C836 230 904 635 904 635",
  "M-138 -453C-138 -453 -70 -48 394 79C858 206 926 611 926 611",
  "M-116 -477C-116 -477 -48 -72 416 55C880 182 948 587 948 587",
  "M-94 -501C-94 -501 -26 -96 438 31C902 158 970 563 970 563",
  "M-72 -525C-72 -525 -4 -120 460 7C924 134 992 539 992 539",
  "M-50 -549C-50 -549 18 -144 482 -17C946 110 1014 515 1014 515",
  "M-28 -573C-28 -573 40 -168 504 -41C968 86 1036 491 1036 491",
  "M-6 -597C-6 -597 62 -192 526 -65C990 62 1058 467 1058 467",
  "M16 -621C16 -621 84 -216 548 -89C1012 38 1080 443 1080 443",
  "M38 -645C38 -645 106 -240 570 -113C1034 14 1102 419 1102 419",
];

const svgEl = ref<SVGSVGElement>();

onMounted(() => {
  const svg = svgEl.value;
  if (!svg) return;
  const isDark = document.documentElement.classList.contains("dark");
  const paths = svg.querySelectorAll<SVGPathElement>(".beam-path");
  paths.forEach((path, i) => {
    const len = path.getTotalLength();
    path.style.setProperty("--len", String(Math.max(len, 1)));
    path.style.animationName = isDark ? "waveDark" : "wave";
    path.style.animationDuration = `${4 + (i % 3) * 1}s`;
    path.style.animationDelay = `${i * 0.4}s`;
    path.style.animationTimingFunction = "linear";
    path.style.animationIterationCount = "infinite";
    path.style.animationFillMode = "both";
  });
});
</script>

<template>
  <div
    class="relative min-h-screen flex items-center justify-center p-4 bg-[#f9fafb] dark:bg-[#0f0f0f] transition-colors duration-300 overflow-hidden"
  >
    <svg
      ref="svgEl"
      aria-hidden="true"
      class="absolute inset-0 w-full h-full pointer-events-none"
      fill="none"
      viewBox="0 0 696 316"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="beamGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#bcccdc" stop-opacity="0" />
          <stop offset="20%" stop-color="#bcccdc" stop-opacity="1" />
          <stop offset="50%" stop-color="#829ab1" stop-opacity="1" />
          <stop offset="80%" stop-color="#627d98" stop-opacity="1" />
          <stop offset="100%" stop-color="#627d98" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="beamGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#486581" stop-opacity="0" />
          <stop offset="20%" stop-color="#486581" stop-opacity="1" />
          <stop offset="50%" stop-color="#334e68" stop-opacity="1" />
          <stop offset="80%" stop-color="#243b53" stop-opacity="1" />
          <stop offset="100%" stop-color="#243b53" stop-opacity="0" />
        </linearGradient>
      </defs>

      <g class="opacity-[0.03] dark:opacity-[0.06]">
        <path
          v-for="(d, i) in pathData"
          :key="'s-' + i"
          :d="d"
          stroke="url(#beamGradLight)"
          class="dark:hidden"
          stroke-width="0.5"
        />
        <path
          v-for="(d, i) in pathData"
          :key="'sd-' + i"
          :d="d"
          stroke="url(#beamGradDark)"
          class="hidden dark:block"
          stroke-width="0.5"
        />
      </g>

      <g>
        <path
          v-for="(d, i) in pathData"
          :key="'b-' + i"
          :d="d"
          class="beam-path dark:hidden"
          stroke="url(#beamGradLight)"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <path
          v-for="(d, i) in pathData"
          :key="'bd-' + i"
          :d="d"
          class="beam-path hidden dark:block"
          stroke="url(#beamGradDark)"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </g>
    </svg>

    <!-- LOGIN STEP -->
    <Card
      v-if="step === 'login'"
      class="relative w-full max-w-[420px] shadow-2xl rounded-3xl overflow-hidden border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616]"
    >
      <template #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-6">
            <img
              src="/images/logos/logo-dark-itc.webp"
              alt="ITC Logo"
              class="h-20 w-auto object-contain dark:hidden"
            />
            <img
              src="/images/logos/logo-light-itc.webp"
              alt="ITC Logo"
              class="h-20 w-auto object-contain hidden dark:block"
            />
          </div>
          <h1
            class="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0"
          >
            Bienvenido de nuevo
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">
            Ingresa a tu cuenta para continuar
          </p>
        </div>
      </template>
      <template #content>
        <form
          @submit.prevent="handleLogin"
          class="flex flex-col gap-6 mt-4 px-2"
        >
          <div class="flex flex-col gap-2">
            <label
              for="email"
              class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1"
              >Correo electrónico</label
            >
            <IconField iconPosition="left">
              <InputIcon class="flex items-center">
                <Mail
                  :size="18"
                  :class="isEmailInvalid ? 'text-red-500' : 'text-gray-400'"
                />
              </InputIcon>
              <InputText
                id="email"
                v-model="email"
                type="email"
                placeholder="Ingresa tu correo electrónico"
                required
                class="w-full"
                :class="{
                  'border-red-500 focus:border-red-500 focus:ring-red-500':
                    isEmailInvalid,
                }"
                @blur="emailTouched = true"
                :pt="{ root: { class: 'pl-10' } }"
              />
            </IconField>
            <small
              v-if="isEmailInvalid"
              class="text-red-500 dark:text-red-400 ml-1"
              >El formato del correo electrónico no es correcto</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label
              for="password"
              class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1"
              >Contraseña</label
            >
            <IconField iconPosition="left">
              <InputIcon class="flex items-center z-10">
                <Lock :size="18" class="text-gray-400" />
              </InputIcon>
              <Password
                id="password"
                v-model="password"
                :feedback="false"
                toggleMask
                placeholder="Ingresa tu contraseña"
                required
                class="w-full"
                inputClass="w-full pl-10"
                :pt="{
                  root: { class: 'w-full' },
                  input: { root: { class: 'w-full pl-10' } },
                }"
              />
            </IconField>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 ml-1">
              <Checkbox v-model="rememberMe" inputId="rememberMe" binary />
              <label
                for="rememberMe"
                class="text-sm font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none"
                >Recuérdame</label
              >
            </div>
            <a
              href="#"
              class="text-sm text-gray-900 hover:text-gray-700 dark:text-white dark:hover:text-gray-300 font-bold underline-offset-4 hover:underline transition-all"
              >¿Olvidaste tu contraseña?</a
            >
          </div>

          <div
            v-if="errorMessage"
            class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50 mt-2"
          >
            {{ errorMessage }}
          </div>

          <Button
            type="submit"
            :loading="isLoading"
            label="Iniciar Sesión"
            class="w-full mt-2 !py-3 !text-base !font-black !shadow-lg hover:!scale-[1.02] transition-all !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl"
          />
        </form>
      </template>
    </Card>

    <!-- MFA STEP -->
    <Card
      v-else-if="step === 'mfa'"
      class="relative w-full max-w-[420px] shadow-2xl rounded-3xl overflow-hidden border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616]"
    >
      <template #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div
              class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center"
            >
              <ShieldCheck
                class="w-8 h-8 text-primary-600 dark:text-primary-400"
              />
            </div>
          </div>
          <h1
            class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0"
          >
            Verificación en dos pasos
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">
            Ingresa el código de 6 dígitos que enviamos a tu correo
          </p>
        </div>
      </template>
      <template #content>
        <form
          @submit.prevent="handleVerificarMfa"
          class="flex flex-col gap-6 mt-4 px-2"
        >
          <div class="flex justify-center">
            <InputOtp
              v-model="mfaCodigo"
              :length="6"
              integerOnly
              class="!gap-3"
              :pt="{
                root: { class: 'flex justify-center' },
                input: {
                  class:
                    '!w-12 !h-14 !text-2xl !font-black !text-center !rounded-xl !border-2 !border-gray-200 dark:!border-gray-700 !bg-gray-50 dark:!bg-[#1a1a1a] focus:!border-primary-500 dark:focus:!border-primary-400',
                },
              }"
            />
          </div>

          <div
            v-if="errorMessage"
            class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50"
          >
            {{ errorMessage }}
          </div>

          <div class="flex flex-col gap-2">
            <Button
              type="submit"
              :loading="isLoading"
              label="Verificar"
              class="w-full !py-3 !text-base !font-black !shadow-lg hover:!scale-[1.02] transition-all !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl"
            />
            <Button
              type="button"
              :loading="reenviando"
              label="Reenviar código"
              variant="text"
              class="!text-gray-500 dark:!text-gray-400 !font-bold !text-sm !underline underline-offset-2 hover:!text-gray-700 dark:hover:!text-gray-300 !border-none"
              @click="handleReenviarCodigo"
            />
          </div>
        </form>
      </template>
    </Card>

    <!-- SETUP STEP -->
    <Card
      v-else-if="step === 'setup'"
      class="relative w-full max-w-[420px] shadow-2xl rounded-3xl overflow-hidden border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616]"
    >
      <template #title>
        <div class="text-center pt-4">
          <div class="flex justify-center mb-4">
            <div
              class="w-16 h-16 rounded-2xl bg-primary-500/10 dark:bg-primary-400/10 flex items-center justify-center"
            >
              <ShieldCheck
                class="w-8 h-8 text-primary-600 dark:text-primary-400"
              />
            </div>
          </div>
          <h1
            class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight m-0"
          >
            Configura tu cuenta
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">
            Completa la configuración de tu cuenta para continuar
          </p>
        </div>
      </template>
      <template #content>
        <form
          @submit.prevent="handleCompletarSetup"
          class="flex flex-col gap-6 mt-4 px-2"
        >
          <div class="flex flex-col gap-2">
            <label
              for="setupPassword"
              class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1"
              >Nueva contraseña (opcional)</label
            >
            <Password
              id="setupPassword"
              v-model="setupPassword"
              :feedback="false"
              toggleMask
              placeholder="Dejar vacío para mantener la actual"
              class="w-full"
              inputClass="w-full"
              :pt="{
                root: { class: 'w-full' },
                input: { root: { class: 'w-full' } },
              }"
            />
            <PasswordStrength
              v-if="setupPassword.length > 0"
              :rules="setupPasswordRules.rules.value"
            />
          </div>

          <div
            class="flex items-center gap-3 bg-gray-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-gray-100 dark:border-white/5"
          >
            <ToggleSwitch
              v-model="activarMfaSetup"
              :pt="{
                root: { class: '!w-10 !h-6' },
                slider: { class: '!rounded-full' },
              }"
            />
            <div>
              <label
                class="text-sm font-bold text-gray-900 dark:text-white cursor-pointer"
                >Activar verificación en dos pasos</label
              >
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Recibirás un código por correo cada vez que inicies sesión
              </p>
            </div>
          </div>

          <div
            v-if="errorMessage"
            class="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-semibold text-center border border-red-200 dark:border-red-800/50"
          >
            {{ errorMessage }}
          </div>

          <Button
            type="submit"
            :loading="isLoading"
            label="Completar configuración"
            class="w-full mt-2 !py-3 !text-base !font-black !shadow-lg hover:!scale-[1.02] transition-all !bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl"
          />
        </form>
      </template>
    </Card>
  </div>
</template>

<style scoped>
:deep(.p-password) {
  width: 100%;
}
:deep(.p-password-input) {
  width: 100%;
}
</style>

<style>
.beam-path {
  stroke-dasharray: var(--len, 3000);
  stroke-dashoffset: var(--len, 3000);
  opacity: 0;
}

@keyframes wave {
  0% {
    stroke-dashoffset: var(--len, 3000);
    opacity: 0;
  }
  10% {
    opacity: 0.4;
  }
  45% {
    stroke-dashoffset: 0;
    opacity: 0.4;
  }
  55% {
    opacity: 0;
  }
  100% {
    stroke-dashoffset: var(--len, 3000);
    opacity: 0;
  }
}

@keyframes waveDark {
  0% {
    stroke-dashoffset: var(--len, 3000);
    opacity: 0;
  }
  10% {
    opacity: 0.75;
  }
  45% {
    stroke-dashoffset: 0;
    opacity: 0.75;
  }
  55% {
    opacity: 0;
  }
  100% {
    stroke-dashoffset: var(--len, 3000);
    opacity: 0;
  }
}
</style>
