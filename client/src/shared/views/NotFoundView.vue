<script setup lang="ts">
import { useRouter } from "vue-router";
import Button from "primevue/button";
import { MapPinOff, Home, ArrowLeft } from "lucide-vue-next";

const router = useRouter();
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-6 bg-gray-50 dark:bg-[#111]">
      <div class="text-center max-w-md">
        <div class="relative mb-10 inline-block">
          <div
            class="w-36 h-36 mx-auto rounded-full bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/20 flex items-center justify-center"
          >
            <MapPinOff class="w-16 h-16 text-amber-400 dark:text-amber-500" />
          </div>
          <div
            class="absolute -top-1 -right-1 w-16 h-16 rounded-full bg-white dark:bg-[#1a1a1a] border-[3px] border-amber-200 dark:border-amber-800/50 flex items-center justify-center shadow-xl"
          >
            <span class="text-2xl font-black text-amber-500">404</span>
          </div>
        </div>

        <h1
          class="text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tight"
        >
          Página no encontrada
        </h1>
        <p
          class="text-gray-500 dark:text-gray-400 font-medium mb-10 leading-relaxed"
        >
          La página que buscas no existe o ha sido movida a otra ubicación.
          Verifica la URL o vuelve al inicio.
        </p>

        <div class="flex items-center justify-center gap-3">
          <Button
            severity="secondary"
            @click="router.back()"
            class="!rounded-xl !font-bold !text-sm !px-6 !py-3 !shadow-sm"
          >
            <template #default>
              <div class="flex items-center gap-2">
                <ArrowLeft class="w-4 h-4" />
                <span>Volver</span>
              </div>
            </template>
          </Button>
          <Button
            @click="router.push('/inicio')"
            class="!rounded-xl !font-bold !text-sm !px-6 !py-3 !shadow-md"
          >
            <template #default>
              <div class="flex items-center gap-2">
                <Home class="w-4 h-4" />
                <span>Ir al Inicio</span>
              </div>
            </template>
          </Button>
        </div>
    </div>
  </div>
</template>
