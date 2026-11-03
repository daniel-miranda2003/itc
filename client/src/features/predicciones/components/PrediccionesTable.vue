<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Menu from "primevue/menu";
import Select from "primevue/select";
import type { MenuItem } from "primevue/menuitem";
import { Bell, CheckCheck, Eye, FileSearch, Mail, MoreVertical, Search, Smartphone } from "lucide-vue-next";
import type { NivelRiesgo, PrediccionEstudiante } from "@/features/dashboard/types/dashboard.types";
import {
  factoresDetonantes,
  NIVELES_RIESGO,
  nivelRiesgo,
  NOMBRES_VARIABLES,
} from "@/features/predicciones/utils/riesgo";

const props = defineProps<{
  predicciones: PrediccionEstudiante[];
  notificandoId: string | null;
}>();

const emit = defineEmits<{
  detalle: [prediccion: PrediccionEstudiante];
  notificar: [prediccion: PrediccionEstudiante];
}>();

const busqueda = ref("");
const nivel = ref<NivelRiesgo | "">("");
const programa = ref("");
const curso = ref("");
const turno = ref("");
const menuAcciones = ref<InstanceType<typeof Menu>>();
const prediccionMenu = ref<PrediccionEstudiante | null>(null);

const acciones = computed<MenuItem[]>(() => {
  const prediccion = prediccionMenu.value;
  if (!prediccion) return [];
  return [
    {
      label: "Diagnóstico SHAP",
      icon: "pi pi-search",
      command: () => emit("detalle", prediccion),
    },
    ...(!prediccion.notificacion?.pushEnviado ? [{
      label: props.notificandoId === prediccion.id ? "Notificando…" : "Notificar",
      icon: "pi pi-bell",
      disabled: props.notificandoId === prediccion.id,
      command: () => emit("notificar", prediccion),
    }] : []),
  ];
});

function abrirAcciones(event: MouseEvent, prediccion: PrediccionEstudiante) {
  prediccionMenu.value = prediccion;
  menuAcciones.value?.toggle(event);
}

const programas = computed(() => [...new Set(props.predicciones.map((p) => p.programa))].sort());
const cursos = computed(() => [...new Set(props.predicciones.map((p) => p.curso))].sort());
const turnos = computed(() => [...new Set(props.predicciones.map((p) => p.turno))].sort());

const filtradas = computed(() => {
  const termino = busqueda.value.trim().toLocaleLowerCase("es");
  return props.predicciones
    .filter((prediccion) => {
      const texto = `${prediccion.nombreEstudiante} ${prediccion.matricula ?? ""}`.toLocaleLowerCase("es");
      return (!termino || texto.includes(termino))
        && (!nivel.value || nivelRiesgo(prediccion.riesgo01).key === nivel.value)
        && (!programa.value || prediccion.programa === programa.value)
        && (!curso.value || prediccion.curso === curso.value)
        && (!turno.value || prediccion.turno === turno.value);
    })
    .sort((a, b) => b.riesgo01 - a.riesgo01);
});

function limpiarFiltros() {
  busqueda.value = "";
  nivel.value = "";
  programa.value = "";
  curso.value = "";
  turno.value = "";
}
</script>

<template>
  <section class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] shadow-sm overflow-hidden">
    <div class="px-5 py-4 border-b border-gray-100 dark:border-[#222]">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 class="text-sm font-semibold text-gray-900 dark:text-white">Priorización de estudiantes evaluados</h2>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Score descendente · explicabilidad SHAP en línea · estado real de notificación</p>
        </div>
        <span class="text-xs font-medium tabular-nums text-gray-500">{{ filtradas.length }} de {{ predicciones.length }} registros</span>
      </div>

      <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-2">
        <div class="relative sm:col-span-2 xl:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
          <InputText v-model="busqueda" placeholder="Buscar estudiante o matrícula" class="w-full !pl-9 !py-2 !text-xs !rounded-lg" />
        </div>
        <Select
          v-model="nivel"
          :options="NIVELES_RIESGO"
          option-label="label"
          option-value="key"
          placeholder="Nivel de riesgo"
          show-clear
          class="w-full !rounded-lg !text-xs"
        />
        <Select v-model="programa" :options="programas" placeholder="Programa" show-clear class="w-full !rounded-lg !text-xs" />
        <Select v-model="curso" :options="cursos" placeholder="Curso" show-clear class="w-full !rounded-lg !text-xs" />
        <Select v-model="turno" :options="turnos" placeholder="Turno" show-clear class="w-full !rounded-lg !text-xs" />
      </div>
    </div>

    <div v-if="filtradas.length" class="overflow-x-auto">
      <table class="w-full min-w-[1180px] text-left text-sm">
        <thead class="border-b border-gray-200 dark:border-[#222] bg-gray-50/70 dark:bg-white/[0.02]">
          <tr>
            <th class="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Estudiante y matrícula</th>
            <th class="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Score de anomalía</th>
            <th class="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Factores detonantes · SHAP</th>
            <th class="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Alerta / canal</th>
            <th class="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-500">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-[#222]">
          <tr v-for="prediccion in filtradas" :key="prediccion.id" class="align-top hover:bg-gray-50/80 dark:hover:bg-white/[0.02] transition-colors">
            <td class="px-5 py-4 w-[250px]">
              <p class="font-semibold text-gray-900 dark:text-white">{{ prediccion.nombreEstudiante }}</p>
              <p class="mt-1 text-[11px] font-mono text-gray-400">{{ prediccion.matricula ?? `ID ${prediccion.estudianteId.slice(0, 8)}` }}</p>
              <p class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{{ prediccion.curso }} · {{ prediccion.paralelo }}</p>
              <p class="mt-0.5 text-[11px] text-gray-400">{{ prediccion.turno }} · {{ prediccion.modalidad }}</p>
            </td>
            <td class="px-4 py-4 w-[190px]">
              <div class="flex items-center justify-between gap-2">
                <span class="text-lg font-semibold tabular-nums" :class="nivelRiesgo(prediccion.riesgo01).text">
                  {{ (prediccion.riesgo01 * 100).toFixed(1) }}%
                </span>
                <span :class="nivelRiesgo(prediccion.riesgo01).badge" class="inline-flex px-2 py-0.5 rounded-md border text-[10px] font-semibold">
                  {{ nivelRiesgo(prediccion.riesgo01).label }}
                </span>
              </div>
              <div class="mt-2 h-1.5 rounded-full bg-gray-100 dark:bg-[#2a2a2a] overflow-hidden">
                <div class="h-full rounded-full" :class="nivelRiesgo(prediccion.riesgo01).bar" :style="{ width: `${prediccion.riesgo01 * 100}%` }" />
              </div>
              <p class="mt-1.5 text-[10px] text-gray-400">Umbral {{ prediccion.umbral.toFixed(2) }} · score {{ prediccion.puntaje.toFixed(4) }}</p>
            </td>
            <td class="px-4 py-4 w-[330px]">
              <div v-if="factoresDetonantes(prediccion.razones).length" class="flex flex-wrap gap-1.5">
                <span
                  v-for="factor in factoresDetonantes(prediccion.razones)"
                  :key="factor.feature"
                  class="inline-flex items-center rounded-md border border-red-100 bg-red-50/70 px-2 py-1 text-[10px] font-medium text-red-700 dark:border-red-500/20 dark:bg-red-500/5 dark:text-red-300"
                  :title="`Contribución marginal SHAP: ${factor.contribucion.toFixed(4)}`"
                >
                  {{ NOMBRES_VARIABLES[factor.feature] ?? factor.feature }}
                  <span class="ml-1 font-semibold tabular-nums">{{ factor.contribucion >= 0 ? "+" : "" }}{{ factor.contribucion.toFixed(2) }}</span>
                </span>
              </div>
              <p v-else class="text-xs text-gray-400">Sin impulsos positivos registrados</p>
              <p class="mt-1.5 text-[10px] text-gray-400">Contribución marginal al aislamiento individual</p>
            </td>
            <td class="px-4 py-4 w-[180px]">
              <template v-if="prediccion.notificacion">
                <p class="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-200">
                  <Smartphone v-if="prediccion.notificacion.canal === 'fcm'" class="w-3.5 h-3.5 text-emerald-500" />
                  <Mail v-else-if="prediccion.notificacion.canal === 'email'" class="w-3.5 h-3.5 text-blue-500" />
                  <Bell v-else class="w-3.5 h-3.5 text-amber-500" />
                  {{ prediccion.notificacion.pushEnviado ? "Notificación móvil enviada" : prediccion.notificacion.canal === "email" ? "Correo enviado" : "Registrada en App" }}
                </p>
                <p class="mt-1.5 flex items-center gap-1 text-[11px]" :class="prediccion.notificacion.leidoEn ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'">
                  <CheckCheck v-if="prediccion.notificacion.leidoEn" class="w-3.5 h-3.5" />
                  <Eye v-else class="w-3.5 h-3.5" />
                  {{ prediccion.notificacion.leidoEn ? "Leída por el estudiante" : "Pendiente de lectura" }}
                </p>
              </template>
              <p v-else class="text-xs text-gray-400">Sin intervención despachada</p>
              <p class="mt-1 text-[10px] text-gray-400">{{ nivelRiesgo(prediccion.riesgo01).accion }}</p>
            </td>
            <td class="px-5 py-4 w-[70px]">
              <div class="flex justify-end">
                <Button
                  text
                  rounded
                  severity="secondary"
                  aria-haspopup="menu"
                  :aria-label="`Acciones para ${prediccion.nombreEstudiante}`"
                  class="!h-9 !w-9 !p-0"
                  @click="abrirAcciones($event, prediccion)"
                >
                  <template #icon><MoreVertical class="h-4 w-4" /></template>
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="px-6 py-12 text-center">
      <FileSearch class="w-8 h-8 mx-auto text-gray-300 dark:text-gray-600" />
      <p class="mt-3 text-sm font-medium text-gray-900 dark:text-white">No hay estudiantes que coincidan con los filtros</p>
      <button class="mt-2 text-xs font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white underline underline-offset-4" @click="limpiarFiltros">Limpiar filtros</button>
    </div>

    <Menu
      ref="menuAcciones"
      :model="acciones"
      :popup="true"
      class="!rounded-xl !border !border-gray-200 dark:!border-[#2a2a2a] !bg-white dark:!bg-[#1a1a1a] !p-1.5 !shadow-xl"
    />
  </section>
</template>
