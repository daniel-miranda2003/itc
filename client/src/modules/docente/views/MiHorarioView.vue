<script setup lang="ts">
import { onMounted, computed, ref } from "vue";
import { apiClient } from "@/core/http/axios";

import { useDocentePanel } from "@/modules/docente/composables/useDocentePanel";
import Skeleton from "primevue/skeleton";
import {
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-vue-next";
import type { HorarioInfo } from "@/modules/docente/types";

const { horario, loading, fetchMiHorario } = useDocentePanel();

type ViewMode = "day" | "week" | "month";
const viewMode = ref<ViewMode>("week");
const currentDate = ref(new Date());

const DIA_LABEL: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

const JS_TO_DIA: Record<number, string> = {
  0: "DOMINGO",
  1: "LUNES",
  2: "MARTES",
  3: "MIERCOLES",
  4: "JUEVES",
  5: "VIERNES",
  6: "SABADO",
};

const COLOR_PALETTE = [
  "from-primary-400 to-primary-500",
  "from-primary-500 to-primary-600",
  "from-primary-600 to-primary-700",
  "from-primary-700 to-primary-800",
  "from-primary-300 to-primary-400",
  "from-primary-800 to-primary-900",
  "from-primary-200 to-primary-300",
  "from-primary-500 to-primary-700",
];

const cursoColors = computed(() => {
  const map = new Map<string, string>();
  let i = 0;
  for (const dia of horario.value) {
    for (const h of dia.horarios) {
      if (!map.has(h.cursoId)) {
        map.set(h.cursoId, COLOR_PALETTE[i % COLOR_PALETTE.length]);
        i++;
      }
    }
  }
  return map;
});

const formatHora = (hora: string) => {
  const [h, m] = hora.split(":");
  return `${h}:${m}`;
};

const getDiaSemana = (date: Date): string => JS_TO_DIA[date.getDay()];

const getHorariosForDay = (diaSemana: string): HorarioInfo[] => {
  const dia = horario.value.find((d) => d.diaSemana === diaSemana);
  return dia?.horarios || [];
};

const dayLabel = computed(() =>
  currentDate.value.toLocaleDateString("es-BO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
);

const currentDayHorarios = computed(() =>
  getHorariosForDay(getDiaSemana(currentDate.value)),
);

const HOURS = Array.from(
  { length: 15 },
  (_, i) => `${String(i + 7).padStart(2, "0")}:00`,
);

const getBlockTop = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return ((h - 7) * 60 + m) * 1.5;
};

const getBlockHeight = (inicio: string, fin: string) => {
  const [h1, m1] = inicio.split(":").map(Number);
  const [h2, m2] = fin.split(":").map(Number);
  return ((h2 - h1) * 60 + (m2 - m1)) * 1.5;
};

const startOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const weekDays = computed(() => {
  const monday = startOfWeek(currentDate.value);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    return d;
  });
});

const weekLabel = computed(() => {
  const days = weekDays.value;
  const start = days[0];
  const end = days[6];
  if (start.getMonth() !== end.getMonth()) {
    return `${start.toLocaleDateString("es-BO", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("es-BO", { month: "short", day: "numeric" })}`;
  }
  return `${start.toLocaleDateString("es-BO", { month: "long" })} ${start.getDate()} - ${end.getDate()}`;
});

const monthDays = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = first.getDay() === 0 ? 6 : first.getDay() - 1;
  const totalDays = last.getDate();
  const days: Date[] = [];

  for (let i = startPad - 1; i >= 0; i--) {
    days.push(new Date(year, month, -i));
  }
  for (let i = 1; i <= totalDays; i++) {
    days.push(new Date(year, month, i));
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push(new Date(year, month + 1, i));
  }
  return days;
});

const monthLabel = computed(() =>
  currentDate.value.toLocaleDateString("es-BO", {
    month: "long",
    year: "numeric",
  }),
);

const isCurrentMonth = (date: Date) =>
  date.getMonth() === currentDate.value.getMonth();

const isToday = (date: Date) => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

// --- Navigation ---
const goPrev = () => {
  const d = new Date(currentDate.value);
  if (viewMode.value === "day") d.setDate(d.getDate() - 1);
  else if (viewMode.value === "week") d.setDate(d.getDate() - 7);
  else d.setMonth(d.getMonth() - 1);
  currentDate.value = d;
};

const goNext = () => {
  const d = new Date(currentDate.value);
  if (viewMode.value === "day") d.setDate(d.getDate() + 1);
  else if (viewMode.value === "week") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  currentDate.value = d;
};

const goToday = () => {
  currentDate.value = new Date();
};

const goToDay = (date: Date) => {
  currentDate.value = date;
  viewMode.value = "day";
};

const headerLabel = computed(() => {
  if (viewMode.value === "day") return dayLabel.value;
  if (viewMode.value === "week") return weekLabel.value;
  return monthLabel.value;
});

const hasClassesOnDay = (date: Date) =>
  enGestion.value && getHorariosForDay(getDiaSemana(date)).length > 0;

const periodoActual = ref<{
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
} | null>(null);

const startOfDay = (d: Date): Date => {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
};

const rangoVisible = computed(() => {
  if (viewMode.value === "day") {
    return { inicio: startOfDay(currentDate.value), fin: startOfDay(currentDate.value) };
  }
  if (viewMode.value === "week") {
    const days = weekDays.value;
    return { inicio: startOfDay(days[0]), fin: startOfDay(days[6]) };
  }
  const y = currentDate.value.getFullYear();
  const m = currentDate.value.getMonth();
  return {
    inicio: new Date(y, m, 1),
    fin: new Date(y, m + 1, 0),
  };
});

const enGestion = computed(() => {
  if (!periodoActual.value) return true;
  const ini = startOfDay(new Date(periodoActual.value.fechaInicio));
  const fin = startOfDay(new Date(periodoActual.value.fechaFin));
  return rangoVisible.value.fin >= ini && rangoVisible.value.inicio <= fin;
});

async function loadPeriodoActual() {
  try {
    const res = await apiClient.get("/periodos-academicos/actual");
    if (res.data?.success) periodoActual.value = res.data.data;
  } catch {
    periodoActual.value = null;
  }
}

onMounted(() => {
  fetchMiHorario();
  loadPeriodoActual();
});
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-5">
    <div
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-5"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center shadow-lg"
          >
            <Calendar class="w-5 h-5 text-white dark:text-gray-900" />
          </div>
          <div>
            <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Horarios
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Horario semanal de tus paralelos
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <button
          @click="goToday"
          class="px-4 py-2 text-sm font-semibold rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#222] transition-colors"
        >
          Hoy
        </button>
        <div
          class="flex items-center rounded-xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden"
        >
          <button
            @click="goPrev"
            class="p-2.5 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#222] transition-colors"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            @click="goNext"
            class="p-2.5 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#222] transition-colors"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
        <h2
          class="text-lg font-bold text-gray-900 dark:text-white capitalize min-w-[180px]"
        >
          {{ headerLabel }}
        </h2>
      </div>
      <div class="flex rounded-xl bg-gray-100 dark:bg-[#222] p-1 gap-1">
        <button
          @click="viewMode = 'day'"
          class="px-4 py-1.5 text-sm font-semibold rounded-lg transition-all"
          :class="
            viewMode === 'day'
              ? 'bg-white dark:bg-[#333] text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          "
        >
          Día
        </button>
        <button
          @click="viewMode = 'week'"
          class="px-4 py-1.5 text-sm font-semibold rounded-lg transition-all"
          :class="
            viewMode === 'week'
              ? 'bg-white dark:bg-[#333] text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          "
        >
          Semanal
        </button>
        <button
          @click="viewMode = 'month'"
          class="px-4 py-1.5 text-sm font-semibold rounded-lg transition-all"
          :class="
            viewMode === 'month'
              ? 'bg-white dark:bg-[#333] text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          "
        >
          Mensual
        </button>
      </div>
    </div>

    <div v-if="loading" class="space-y-6">
      <div
        v-for="i in 5"
        :key="i"
        class="rounded-2xl border border-gray-200 dark:border-[#222] bg-white dark:bg-[#161616] p-6"
      >
        <Skeleton width="20%" height="1.25rem" class="mb-4" />
        <div class="space-y-3">
          <Skeleton width="100%" height="4rem" borderRadius="1rem" />
          <Skeleton width="100%" height="4rem" borderRadius="1rem" />
        </div>
      </div>
    </div>

    <div v-else-if="horario.length === 0" class="text-center py-20">
      <div
        class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4"
      >
        <Calendar class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">
        Sin horario asignado
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">
        No tienes horarios registrados para esta gestión.
      </p>
    </div>

    <div v-else-if="!enGestion" class="text-center py-20">
      <div
        class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4"
      >
        <Calendar class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">
        Fuera del periodo académico
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">
        {{ periodoActual?.nombre }}: no hay clases en las fechas mostradas.
      </p>
    </div>

    <div
      v-else-if="viewMode === 'day'"
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden"
    >
      <div
        class="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#222]"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center"
          >
            <Calendar class="w-4 h-4 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p class="font-bold text-gray-900 dark:text-white capitalize">
              {{
                DIA_LABEL[getDiaSemana(currentDate)] ||
                getDiaSemana(currentDate)
              }}
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{
                currentDate.toLocaleDateString("es-BO", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-gray-500 dark:text-gray-400"
            >{{ currentDayHorarios.length }} clase{{
              currentDayHorarios.length !== 1 ? "s" : ""
            }}</span
          >
        </div>
      </div>

      <div
        class="relative px-4 pb-4"
        :style="{ height: getBlockTop('22:00') + 'px' }"
      >
        <div
          v-for="hour in HOURS"
          :key="hour"
          class="absolute left-0 right-0 flex items-start gap-2"
          :style="{ top: getBlockTop(hour + ':00') + 'px' }"
        >
          <div
            class="w-12 text-[11px] font-semibold text-gray-400 dark:text-gray-500 text-right shrink-0 pt-0 leading-none -translate-y-1/2"
          >
            {{ hour }}
          </div>
          <div class="flex-1 border-t border-gray-100 dark:border-[#222]"></div>
        </div>
        <div
          class="absolute left-[60px] right-4 top-0 pointer-events-none"
          :style="{ height: getBlockTop('22:00') + 'px' }"
        >
          <div
            v-for="h in currentDayHorarios"
            :key="h.id"
            class="absolute left-0 right-0 rounded-xl p-3 text-white pointer-events-auto cursor-pointer overflow-hidden shadow-md bg-gradient-to-br"
            :style="{
              top: getBlockTop(h.horaInicio) + 'px',
              height:
                Math.max(getBlockHeight(h.horaInicio, h.horaFin), 36) + 'px',
            }"
            :class="cursoColors.get(h.cursoId) || 'from-gray-500 to-gray-600'"
          >
            <div class="flex items-start justify-between h-full gap-2">
              <div class="min-w-0 flex-1">
                <p class="text-[11px] text-white/70 leading-tight truncate">
                  {{ h.cursoNombre }}
                </p>
                <p class="font-bold text-sm leading-tight truncate">
                  {{ h.paraleloNombre }}
                </p>
                <div class="flex items-center gap-2 mt-1">
                  <span
                    class="text-[11px] font-semibold text-white/90 bg-white/20 px-1.5 py-0.5 rounded"
                  >
                    {{ formatHora(h.horaInicio) }} - {{ formatHora(h.horaFin) }}
                  </span>
                  <span
                    class="flex items-center gap-1 text-[10px] text-white/60"
                  >
                    <MapPin class="w-3 h-3" />
                    {{ h.aulaNombre }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="currentDayHorarios.length === 0"
          class="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div class="text-center">
            <div
              class="w-14 h-14 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-3"
            >
              <Clock class="w-7 h-7 text-gray-400" />
            </div>
            <p class="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Sin clases este día
            </p>
          </div>
        </div>
      </div>
    </div>
    <div
      v-else-if="viewMode === 'week'"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-3"
    >
      <div
        v-for="day in weekDays"
        :key="day.toISOString()"
        @click="goToDay(day)"
        class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
      >
        <div
          class="px-5 py-4 border-b border-gray-100 dark:border-[#222]"
          :class="
            isToday(day)
              ? 'bg-[var(--p-primary-50)] dark:bg-[var(--p-primary-900)]/20'
              : ''
          "
        >
          <div class="flex items-center justify-between">
            <h3
              class="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wider"
            >
              {{ DIA_LABEL[getDiaSemana(day)] || getDiaSemana(day) }}
            </h3>
            <div
              v-if="hasClassesOnDay(day)"
              class="w-2 h-2 rounded-full bg-primary-500"
            ></div>
          </div>
          <p
            class="text-xs mt-0.5"
            :class="
              isToday(day)
                ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)] font-bold'
                : 'text-gray-400 dark:text-gray-500'
            "
          >
            {{ day.getDate() }}
          </p>
        </div>
        <div class="p-3 space-y-2">
          <div
            v-for="h in getHorariosForDay(getDiaSemana(day)).slice(0, 3)"
            :key="h.id"
            class="rounded-xl bg-gradient-to-br p-3 text-white"
            :class="cursoColors.get(h.cursoId) || 'from-gray-500 to-gray-600'"
          >
            <p class="text-[11px] text-white/70 leading-tight truncate">
              {{ h.cursoNombre }}
            </p>
            <p class="font-bold text-xs leading-tight truncate">
              {{ h.paraleloNombre }}
            </p>
            <div class="flex items-center gap-2 mt-1 text-[10px] text-white/70">
              <span class="flex items-center gap-1">
                <Clock class="w-3 h-3 shrink-0" />
                {{ formatHora(h.horaInicio) }} - {{ formatHora(h.horaFin) }}
              </span>
              <span class="flex items-center gap-1">
                <MapPin class="w-3 h-3 shrink-0" />
                {{ h.aulaNombre }}
              </span>
            </div>
          </div>
          <div
            v-if="getHorariosForDay(getDiaSemana(day)).length > 3"
            class="text-center text-[10px] font-semibold text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]"
          >
            +{{ getHorariosForDay(getDiaSemana(day)).length - 3 }} más
          </div>
          <div
            v-if="getHorariosForDay(getDiaSemana(day)).length === 0"
            class="text-center py-4 text-gray-400 dark:text-gray-500 text-xs"
          >
            Sin clases
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden"
    >
      <div class="grid grid-cols-7 border-b border-gray-100 dark:border-[#222]">
        <div
          v-for="h in ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']"
          :key="h"
          class="px-3 py-3 text-xs font-bold uppercase text-gray-400 dark:text-gray-500 text-center tracking-wider"
        >
          {{ h }}
        </div>
      </div>
      <div class="grid grid-cols-7">
        <div
          v-for="(day, idx) in monthDays"
          :key="idx"
          @click="goToDay(day)"
          class="min-h-[96px] p-2 border-b border-r border-gray-100 dark:border-[#222] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
          :class="
            !isCurrentMonth(day) ? 'bg-gray-50/50 dark:bg-[#0f0f0f]/50' : ''
          "
        >
          <div class="flex items-center justify-between mb-1.5">
            <span
              class="text-xs font-bold w-7 h-7 flex items-center justify-center rounded-full"
              :class="
                isToday(day)
                  ? 'bg-[var(--p-primary-700)] text-white'
                  : isCurrentMonth(day)
                    ? 'text-gray-700 dark:text-gray-300'
                    : 'text-gray-400 dark:text-gray-600'
              "
            >
              {{ day.getDate() }}
            </span>
            <div
              v-if="hasClassesOnDay(day)"
              class="w-1.5 h-1.5 rounded-full bg-primary-500"
            ></div>
          </div>
          <div class="space-y-1">
            <div
              v-for="h in getHorariosForDay(getDiaSemana(day)).slice(0, 2)"
              :key="h.id"
              class="rounded-md px-1.5 py-1 text-[9px] font-semibold text-white leading-tight truncate bg-gradient-to-br"
              :class="cursoColors.get(h.cursoId) || 'from-gray-500 to-gray-600'"
            >
              <span class="opacity-80">{{ formatHora(h.horaInicio) }}</span>
              {{ h.cursoNombre }} · {{ h.paraleloNombre }}
            </div>
            <div
              v-if="getHorariosForDay(getDiaSemana(day)).length > 2"
              class="text-[9px] font-semibold text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)] text-center"
            >
              +{{ getHorariosForDay(getDiaSemana(day)).length - 2 }} más
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
