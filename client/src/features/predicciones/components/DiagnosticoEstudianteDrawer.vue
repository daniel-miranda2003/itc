<script setup lang="ts">
import Button from "primevue/button";
import { Bell, CheckCheck, Download, Mail, Smartphone, X } from "lucide-vue-next";
import type { PrediccionEstudiante } from "@/features/dashboard/types/dashboard.types";
import ShapIndividualChart from "@/features/predicciones/components/ShapIndividualChart.vue";
import {
  CLAVES_VARIABLES,
  formatoFecha,
  formatoVariable,
  nivelRiesgo,
  NOMBRES_VARIABLES,
} from "@/features/predicciones/utils/riesgo";

defineProps<{
  abierto: boolean;
  estudiante: PrediccionEstudiante | null;
  notificando: boolean;
  exportando: boolean;
}>();

const emit = defineEmits<{
  cerrar: [];
  notificar: [estudiante: PrediccionEstudiante];
  exportar: [estudiante: PrediccionEstudiante];
}>();

function etiquetaCanal(canal: string): string {
  if (canal === "fcm") return "Notificación móvil";
  if (canal === "email") return "Correo electrónico";
  return "Notificación en App";
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="abierto && estudiante" class="fixed inset-0 z-50 flex justify-end">
        <div class="absolute inset-0 bg-black/40" @click="emit('cerrar')" />
        <aside class="relative w-full max-w-2xl bg-white dark:bg-[#161616] shadow-xl h-full overflow-y-auto" role="dialog" aria-modal="true" aria-label="Diagnóstico causal individual">
          <header class="sticky top-0 z-10 border-b border-gray-200 dark:border-[#222] bg-white/95 dark:bg-[#161616]/95 backdrop-blur px-6 py-4">
            <div class="flex items-start justify-between gap-4">
              <div class="min-w-0">
                <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Diagnóstico causal individual</p>
                <h2 class="mt-1 text-lg font-semibold text-gray-900 dark:text-white truncate">{{ estudiante.nombreEstudiante }}</h2>
                <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{{ estudiante.curso }} · {{ estudiante.paralelo }} · {{ estudiante.turno }}</p>
              </div>
              <button class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#262626]" aria-label="Cerrar diagnóstico" @click="emit('cerrar')">
                <X class="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </header>

          <div class="p-6 space-y-6">
            <section class="rounded-xl border border-gray-200 dark:border-[#222] p-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Score de anomalía</p>
                  <p class="mt-1 text-3xl font-semibold tabular-nums" :class="nivelRiesgo(estudiante.riesgo01).text">{{ (estudiante.riesgo01 * 100).toFixed(1) }}%</p>
                  <p class="mt-1 text-xs font-mono text-gray-400">{{ estudiante.versionModelo }} · puntaje {{ estudiante.puntaje.toFixed(4) }}</p>
                </div>
                <div class="sm:text-right">
                  <span :class="nivelRiesgo(estudiante.riesgo01).badge" class="inline-flex px-2.5 py-1 rounded-md border text-xs font-semibold">Riesgo {{ nivelRiesgo(estudiante.riesgo01).label }}</span>
                  <p class="mt-2 text-xs text-gray-500">{{ nivelRiesgo(estudiante.riesgo01).accion }}</p>
                </div>
              </div>
              <div class="mt-4 h-2 rounded-full bg-gray-100 dark:bg-[#2a2a2a] overflow-hidden">
                <div class="h-full rounded-full" :class="nivelRiesgo(estudiante.riesgo01).bar" :style="{ width: `${estudiante.riesgo01 * 100}%` }" />
              </div>
            </section>

            <section class="rounded-xl border border-gray-200 dark:border-[#222] p-5">
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Desglose SHAP individual</h3>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Contribuciones marginales positivas y negativas sobre el aislamiento del estudiante.</p>
              <div class="mt-4 flex items-center gap-4 text-[10px] text-gray-400">
                <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-red-500" />Empuja hacia la anomalía</span>
                <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-emerald-500" />Reduce el aislamiento</span>
              </div>
              <ShapIndividualChart :razones="estudiante.razones" />
            </section>

            <section class="rounded-xl border border-gray-200 dark:border-[#222] p-5">
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Ficha de las 14 variables predictoras</h3>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Valores de entrada utilizados por el motor en esta evaluación.</p>
              <dl v-if="estudiante.variables" class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y sm:divide-y-0 divide-gray-100 dark:divide-[#222]">
                <div v-for="clave in CLAVES_VARIABLES" :key="clave" class="flex items-center justify-between gap-4 py-2.5 border-b border-gray-50 dark:border-white/[0.03]">
                  <dt class="text-xs text-gray-500 dark:text-gray-400">{{ NOMBRES_VARIABLES[clave] }}</dt>
                  <dd class="text-xs font-semibold tabular-nums text-gray-900 dark:text-white text-right">{{ formatoVariable(clave, estudiante.variables[clave]) }}</dd>
                </div>
              </dl>
              <p v-else class="mt-4 rounded-lg bg-amber-50 dark:bg-amber-500/5 px-3 py-3 text-xs text-amber-700 dark:text-amber-300">Este registro histórico no tiene el vector persistido. Ejecute una re-evaluación para completar la ficha.</p>
            </section>

            <section class="rounded-xl border border-gray-200 dark:border-[#222] p-5">
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Trazabilidad de intervención</h3>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Historial operativo de alertas y lectura por el estudiante.</p>
              <ol v-if="estudiante.trazabilidad.length" class="mt-4 space-y-3">
                <li v-for="evento in estudiante.trazabilidad" :key="evento.id" class="rounded-lg border border-gray-100 dark:border-[#222] bg-gray-50/60 dark:bg-white/[0.02] p-3">
                  <div class="flex items-start justify-between gap-3">
                    <p class="flex items-center gap-2 text-xs font-semibold text-gray-800 dark:text-gray-100">
                      <Smartphone v-if="evento.canal === 'fcm'" class="w-3.5 h-3.5 text-emerald-500" />
                      <Mail v-else-if="evento.canal === 'email'" class="w-3.5 h-3.5 text-blue-500" />
                      <Bell v-else class="w-3.5 h-3.5 text-amber-500" />
                      {{ etiquetaCanal(evento.canal) }}
                    </p>
                    <span class="text-[10px] text-gray-400">{{ formatoFecha(evento.creadoEn) }}</span>
                  </div>
                  <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">{{ evento.mensaje ?? "Alerta registrada" }}</p>
                  <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-400">
                    <span>{{ evento.enviadoEn ? `Despachada: ${formatoFecha(evento.enviadoEn)}` : "Sin confirmación de despacho externo" }}</span>
                    <span v-if="evento.leidoEn" class="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><CheckCheck class="w-3 h-3" />Leída: {{ formatoFecha(evento.leidoEn) }}</span>
                    <span v-else>Pendiente de lectura</span>
                  </div>
                </li>
              </ol>
              <p v-else class="mt-4 py-5 text-center text-xs text-gray-400">Aún no se registran intervenciones para este estudiante.</p>
            </section>
          </div>

          <footer class="sticky bottom-0 flex flex-col sm:flex-row justify-end gap-2 border-t border-gray-200 dark:border-[#222] bg-white/95 dark:bg-[#161616]/95 backdrop-blur px-6 py-4">
            <Button label="Exportar ficha individual" severity="secondary" outlined :loading="exportando" @click="emit('exportar', estudiante)" class="!rounded-lg !text-xs !font-semibold">
              <template #icon><Download class="w-4 h-4 mr-2" /></template>
            </Button>
            <Button label="Disparar alerta inmediata" :loading="notificando" @click="emit('notificar', estudiante)" class="!rounded-lg !text-xs !font-semibold !bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none">
              <template #icon><Bell class="w-4 h-4 mr-2" /></template>
            </Button>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-enter-active { transition: opacity 0.25s ease; }
.drawer-leave-active { transition: opacity 0.2s ease; }
.drawer-enter-from,
.drawer-leave-to { opacity: 0; }
.drawer-enter-active aside { animation: slide-in 0.25s ease; }
@keyframes slide-in { from { transform: translateX(24px); } to { transform: translateX(0); } }
</style>
