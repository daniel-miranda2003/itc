<script setup lang="ts">
import { useAuth } from "@/modules/auth/composables/useAuth";
import InputText from "primevue/inputtext";
import Password from "primevue/password";
import Button from "primevue/button";
import Card from "primevue/card";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import Checkbox from "primevue/checkbox";
import { Mail, Lock } from "lucide-vue-next";

const { email, password, rememberMe, isLoading, errorMessage, handleLogin } =
  useAuth();
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center p-4 bg-[#f9fafb] dark:bg-[#0f0f0f] transition-colors duration-300"
  >
    <Card
      class="w-full max-w-[420px] shadow-2xl rounded-3xl overflow-hidden border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616]"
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
            >
              Correo electrónico
            </label>
            <IconField iconPosition="left">
              <InputIcon class="flex items-center">
                <Mail :size="18" class="text-gray-400" />
              </InputIcon>
              <InputText
                id="email"
                v-model="email"
                type="email"
                placeholder="ejemplo@correo.com"
                required
                class="w-full"
                :pt="{ root: { class: 'pl-10' } }"
              />
            </IconField>
          </div>

          <div class="flex flex-col gap-2">
            <label
              for="password"
              class="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1"
            >
              Contraseña
            </label>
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
              >
                Recuérdame
              </label>
            </div>
            <a
              href="#"
              class="text-sm text-gray-900 hover:text-gray-700 dark:text-white dark:hover:text-gray-300 font-bold underline-offset-4 hover:underline transition-all"
            >
              ¿Olvidaste tu contraseña?
            </a>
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
  </div>
</template>

<style scoped>
:deep(.p-password) {
  width: 100%;
}
:deep(.p-password-input) {
  width: 100%;
  padding-left: 2.5rem;
}
</style>
