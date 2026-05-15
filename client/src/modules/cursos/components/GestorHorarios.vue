<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { cursoService } from "@/modules/cursos/services/cursoService";
import { useToast } from "primevue/usetoast";
import type {
  Horario,
  HorarioForm,
  AulaDisponibilidad,
} from "@/modules/cursos/types";
import type { ConflictoHorario } from "@/shared/utils/horarios";
import Button from "primevue/button";
import Select from "primevue/select";
import Dialog from "primevue/dialog";
import {
  Clock,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Sun,
  Sunset,
  Moon,
  CalendarDays,
  CalendarRange,
  LayoutList,
} from "lucide-vue-next";

const props = defineProps<{
  initialHorarios?: Horario[];
  paraleloId?: string;
  paraleloNombre?: string;
  turnoSeleccionado?: string;
  readonly?: boolean;
  conflictos?: ConflictoHorario[];
}>();

const emit = defineEmits<{ (e: "updated", horarios: Horario[]): void }>();

const toast = useToast();

const horarios = ref<Horario[]>([]);
const loadingHorarios = ref(false);
const showDialog = ref(false);
const editandoId = ref<string | null>(null);
const loadingGuardar = ref(false);
const loadingEliminar = ref<string | null>(null);
const conflictoError = ref<string | null>(null);

const confirmDeleteId = ref<string | null>(null);
const showConfirmDelete = computed({
  get: () => confirmDeleteId.value !== null,
  set: (v: boolean) => {
    if (!v) confirmDeleteId.value = null;
  },
});

const diasSeleccionados = ref<string[]>([]);

const form = ref<HorarioForm>({
  aulaId: "",
  diaSemana: "LUNES",
  horaInicio: "",
  horaFin: "",
});

const diasSemana = [
  { label: "Lunes", value: "LUNES" },
  { label: "Martes", value: "MARTES" },
  { label: "Miércoles", value: "MIERCOLES" },
  { label: "Jueves", value: "JUEVES" },
  { label: "Viernes", value: "VIERNES" },
  { label: "Sábado", value: "SABADO" },
];

const diasSemanaMap = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
};

const DIA_LABEL: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
};

const horasDisponibles = computed(() => {
  const horas: { label: string; value: string }[] = [];
  for (let h = 6; h <= 22; h++) {
    for (const m of [0, 15, 30, 45]) {
      if (h === 22 && m > 0) break;
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      horas.push({ label: `${hh}:${mm}`, value: `${hh}:${mm}` });
    }
  }
  return horas;
});

const horasFinDisponibles = computed(() => {
  if (!form.value.horaInicio) return horasDisponibles.value;
  return horasDisponibles.value.filter((h) => h.value > form.value.horaInicio);
});

const horaError = computed(() => {
  if (
    form.value.horaInicio &&
    form.value.horaFin &&
    form.value.horaFin <= form.value.horaInicio
  ) {
    return "La hora fin debe ser posterior a la hora inicio";
  }
  return "";
});

const aulas = ref<AulaDisponibilidad[]>([]);
const loadingAulas = ref(false);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const canLoadAulas = computed(
  () =>
    !!form.value.horaInicio &&
    !!form.value.horaFin &&
    form.value.horaFin > form.value.horaInicio &&
    (editandoId.value
      ? !!form.value.diaSemana
      : diasSeleccionados.value.length > 0),
);

const cargarAulas = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  if (!canLoadAulas.value) {
    aulas.value = [];
    return;
  }
  debounceTimer = setTimeout(async () => {
    loadingAulas.value = true;
    try {
      const diaAVerificar = editandoId.value
        ? form.value.diaSemana
        : diasSeleccionados.value[0];

      const res = await cursoService.disponibilidadAulas({
        diaSemana: diaAVerificar as any,
        horaInicio: form.value.horaInicio,
        horaFin: form.value.horaFin,
        horarioId:
          editandoId.value && !editandoId.value.startsWith("temp-")
            ? editandoId.value
            : undefined,
        cursoId: props.paraleloId || undefined,
      });
      aulas.value = res.data;
    } catch {
      aulas.value = [];
    } finally {
      loadingAulas.value = false;
    }
  }, 300);
};

watch(
  [
    () => form.value.horaInicio,
    () => form.value.horaFin,
    () => form.value.diaSemana,
    () => diasSeleccionados.value,
  ],
  cargarAulas,
);

const aulaSeleccionada = computed<AulaDisponibilidad | null>(
  () => aulas.value.find((a) => a.id === form.value.aulaId) ?? null,
);

const aulaOcupada = computed(
  () => aulaSeleccionada.value !== null && !aulaSeleccionada.value.disponible,
);

const opcionesAula = computed(() => [
  ...aulas.value.filter((a) => a.disponible),
  ...aulas.value.filter((a) => !a.disponible),
]);

const horariosPreview = computed(() => {
  return diasSeleccionados.value.map((dia) => ({
    diaSemana: dia,
    horaInicio: form.value.horaInicio,
    horaFin: form.value.horaFin,
    aulaId: form.value.aulaId,
  }));
});

const SUGERENCIAS = [
  {
    label: "Lun–Vie Mañana",
    dias: ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES"],
    inicio: "07:00",
    fin: "09:00",
    icono: Sun,
  },
  {
    label: "Lun–Vie Tarde",
    dias: ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES"],
    inicio: "14:00",
    fin: "16:00",
    icono: Sunset,
  },
  {
    label: "Lun–Vie Noche",
    dias: ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES"],
    inicio: "19:00",
    fin: "21:00",
    icono: Moon,
  },
  {
    label: "Lun–Mié–Vie",
    dias: ["LUNES", "MIERCOLES", "VIERNES"],
    inicio: "07:00",
    fin: "09:00",
    icono: CalendarDays,
  },
  {
    label: "Mar–Jue",
    dias: ["MARTES", "JUEVES"],
    inicio: "07:00",
    fin: "10:00",
    icono: CalendarRange,
  },
  {
    label: "Sábados",
    dias: ["SABADO"],
    inicio: "08:00",
    fin: "12:00",
    icono: LayoutList,
  },
];

const aplicarSugerencia = (s: (typeof SUGERENCIAS)[0]) => {
  diasSeleccionados.value = [...s.dias];
  form.value.horaInicio = s.inicio;
  form.value.horaFin = s.fin;
};

const seleccionarTodosSemana = () => {
  diasSeleccionados.value = [
    "LUNES",
    "MARTES",
    "MIERCOLES",
    "JUEVES",
    "VIERNES",
  ];
};

const seleccionarLunesMieFri = () => {
  diasSeleccionados.value = ["LUNES", "MIERCOLES", "VIERNES"];
};

const seleccionarMarJue = () => {
  diasSeleccionados.value = ["MARTES", "JUEVES"];
};

const limpiarDias = () => {
  diasSeleccionados.value = [];
};

const cargarHorarios = async () => {
  if (!props.paraleloId) {
    if (props.initialHorarios) {
      horarios.value = [...props.initialHorarios];
    } else {
      horarios.value = [];
    }
    return;
  }
  loadingHorarios.value = true;
  try {
    const res = await cursoService.listarHorarios(props.paraleloId);
    horarios.value = res.data;
  } finally {
    loadingHorarios.value = false;
  }
};

cargarHorarios();

watch(
  () => props.turnoSeleccionado,
  () => {
    cargarHorarios();
  },
);

const abrirCrear = () => {
  editandoId.value = null;
  form.value = { aulaId: "", diaSemana: "LUNES", horaInicio: "", horaFin: "" };
  diasSeleccionados.value = [];
  aulas.value = [];
  conflictoError.value = null;
  showDialog.value = true;
};

const abrirEditar = (h: Horario) => {
  editandoId.value = h.id ?? null;
  form.value = {
    aulaId: h.aulaId,
    diaSemana: h.diaSemana as HorarioForm["diaSemana"],
    horaInicio: h.horaInicio,
    horaFin: h.horaFin,
  };
  diasSeleccionados.value = [h.diaSemana];
  conflictoError.value = null;
  aulas.value = [];
  showDialog.value = true;
  cargarAulas();
};

const guardar = async () => {
  if (editandoId.value) {
    if (
      diasSeleccionados.value.length === 0 ||
      !form.value.aulaId ||
      !form.value.horaInicio ||
      !form.value.horaFin ||
      horaError.value
    )
      return;
    loadingGuardar.value = true;
    conflictoError.value = null;
    form.value.diaSemana = diasSeleccionados.value[0] as any;
    try {
      const tieneConflicto = horarios.value.some((h) => {
        if (h.id === editandoId.value) return false;
        return (
          h.diaSemana === form.value.diaSemana &&
          form.value.horaInicio < h.horaFin &&
          form.value.horaFin > h.horaInicio
        );
      });

      if (tieneConflicto) {
        const msg = `Solapamiento detectado: el día ${DIA_LABEL[form.value.diaSemana as string] || form.value.diaSemana} ya tiene un bloque en ese rango horario.`;
        conflictoError.value = msg;
        toast.add({
          severity: "warn",
          summary: "Conflicto de horario",
          detail: msg,
          life: 5000,
        });
        loadingGuardar.value = false;
        return;
      }

      if (props.paraleloId) {
        await cursoService.actualizarHorario(
          props.paraleloId,
          editandoId.value,
          form.value,
        );
      } else {
        const idx = horarios.value.findIndex((h) => h.id === editandoId.value);
        if (idx !== -1) {
          horarios.value[idx] = {
            ...horarios.value[idx],
            ...form.value,
            aula: aulas.value.find((a) => a.id === form.value.aulaId) as any,
          };
        }
      }
      showDialog.value = false;
      if (props.paraleloId) await cargarHorarios();
      emit("updated", horarios.value);
    } catch (err: any) {
      const data = err?.response?.data;
      if (err?.response?.status === 409 && data?.detalle) {
        conflictoError.value = `Conflicto: ${data.detalle.cursoConflicto} · ${data.detalle.horaInicioConflicto}–${data.detalle.horaFinConflicto}`;
      } else {
        conflictoError.value = data?.message ?? "Error al guardar el horario";
      }
    } finally {
      loadingGuardar.value = false;
    }
  } else {
    if (
      diasSeleccionados.value.length === 0 ||
      !form.value.aulaId ||
      !form.value.horaInicio ||
      !form.value.horaFin ||
      horaError.value
    )
      return;
    loadingGuardar.value = true;
    conflictoError.value = null;
    try {
      const conflictosLocales: string[] = [];
      for (const dia of diasSeleccionados.value) {
        const tieneConflicto = horarios.value.some((h) => {
          return (
            h.diaSemana === dia &&
            form.value.horaInicio < h.horaFin &&
            form.value.horaFin > h.horaInicio
          );
        });
        if (tieneConflicto) {
          conflictosLocales.push(DIA_LABEL[dia] || dia);
        }
      }

      if (conflictosLocales.length > 0) {
        const msg = `Solapamiento detectado en: ${conflictosLocales.join(", ")}. Ya existe un bloque en ese rango horario.`;
        conflictoError.value = msg;
        toast.add({
          severity: "warn",
          summary: "Conflicto de horario",
          detail: msg,
          life: 5000,
        });
        loadingGuardar.value = false;
        return;
      }

      for (const dia of diasSeleccionados.value) {
        const nuevoHorarioData = {
          aulaId: form.value.aulaId,
          diaSemana: dia as any,
          horaInicio: form.value.horaInicio,
          horaFin: form.value.horaFin,
        };

        if (props.paraleloId) {
          await cursoService.crearHorario(props.paraleloId, nuevoHorarioData);
        } else {
          horarios.value.push({
            id: `temp-${Date.now()}-${Math.random()}`,
            ...nuevoHorarioData,
            aula: aulas.value.find((a) => a.id === form.value.aulaId) as any,
          });
        }
      }
      showDialog.value = false;
      if (props.paraleloId) await cargarHorarios();
      emit("updated", horarios.value);
    } catch (err: any) {
      const data = err?.response?.data;
      let msg = "Error al guardar los horarios";
      if (err?.response?.status === 409 && data?.detalle) {
        msg = `Conflicto de aula: ${data.detalle.cursoConflicto} · ${data.detalle.horaInicioConflicto}–${data.detalle.horaFinConflicto}`;
      } else if (data?.message) {
        msg = data.message;
      }
      conflictoError.value = msg;
      toast.add({
        severity: "error",
        summary: "No se pudo guardar",
        detail: msg,
        life: 6000,
      });
    } finally {
      loadingGuardar.value = false;
    }
  }
};

const eliminar = async (id: string) => {
  loadingEliminar.value = id;
  try {
    if (props.paraleloId) {
      await cursoService.eliminarHorario(props.paraleloId, id);
    } else {
      horarios.value = horarios.value.filter((h) => h.id !== id);
    }
    confirmDeleteId.value = null;
    if (props.paraleloId) await cargarHorarios();
    emit("updated", horarios.value);
  } finally {
    loadingEliminar.value = null;
  }
};

const getConflictosItem = (h: Horario) => {
  if (!props.conflictos) return [];
  return props.conflictos.filter((c) => {
    const b1Matches =
      c.bloque1.aulaId === h.aulaId &&
      c.bloque1.diaSemana === h.diaSemana &&
      c.bloque1.horaInicio === h.horaInicio &&
      c.bloque1.paraleloNombre === props.paraleloNombre;

    const b2Matches =
      c.bloque2.aulaId === h.aulaId &&
      c.bloque2.diaSemana === h.diaSemana &&
      c.bloque2.horaInicio === h.horaInicio &&
      c.bloque2.paraleloNombre === props.paraleloNombre;

    return b1Matches || b2Matches;
  });
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <span class="text-sm font-bold text-gray-500 dark:text-gray-400">
        {{ horarios.length }} bloque(s) registrado(s)
      </span>
      <Button
        v-if="!readonly"
        @click="abrirCrear"
        size="small"
        class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-4 !py-2 !rounded-xl shadow-lg hover:!scale-105 transition-transform flex items-center gap-2"
      >
        <Plus class="w-3.5 h-3.5" />
        <span
          >Agregar bloque
          {{ paraleloNombre ? "al " + paraleloNombre : "" }}</span
        >
      </Button>
    </div>

    <div
      v-if="readonly"
      class="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800"
    >
      <AlertTriangle class="w-4 h-4 text-amber-500 shrink-0" />
      <span class="text-xs font-bold text-amber-700 dark:text-amber-400"
        >Curso dado de baja — gestión de horarios deshabilitada</span
      >
    </div>

    <div v-if="loadingHorarios" class="space-y-2">
      <div
        v-for="i in 3"
        :key="i"
        class="h-14 bg-gray-100 dark:bg-[#222] rounded-xl animate-pulse"
      />
    </div>

    <div
      v-else-if="horarios.length === 0"
      class="p-10 text-center border-2 border-dashed border-gray-100 dark:border-white/5 rounded-3xl group hover:border-gray-300 dark:hover:border-white/20 transition-colors"
    >
      <div
        class="w-12 h-12 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform"
      >
        <Clock class="w-6 h-6 text-gray-400" />
      </div>
      <p
        class="text-sm text-gray-900 dark:text-white font-black uppercase tracking-widest mb-2"
      >
        Sin Horarios
      </p>
      <p
        class="text-xs text-gray-500 dark:text-gray-400 max-w-[280px] mx-auto leading-relaxed"
      >
        Haga clic en <b>Agregar bloque</b> para definir los días y el aula de
        este paralelo.
      </p>
    </div>

    <div
      v-else-if="horarios.length === 0"
      class="p-8 text-center border-2 border-dashed border-gray-200 dark:border-[#333] rounded-2xl"
    >
      <Clock class="w-8 h-8 text-gray-300 mx-auto mb-2" />
      <p class="text-sm text-gray-400 font-bold">Sin horarios asignados</p>
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="h in horarios"
        :key="h.id"
        class="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#262626] group hover:border-gray-300 dark:hover:border-[#444] transition-all"
        :class="{
          '!border-red-500 !bg-red-50/50 dark:!bg-red-900/10':
            getConflictosItem(h).length > 0,
        }"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div
              class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center shrink-0"
              :class="{
                '!bg-red-500': getConflictosItem(h).length > 0,
              }"
            >
              <Clock class="w-5 h-5 text-white dark:text-gray-900" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span
                  class="font-black text-sm text-gray-900 dark:text-white"
                  >{{ DIA_LABEL[h.diaSemana] ?? h.diaSemana }}</span
                >
                <span class="text-xs text-gray-500 dark:text-gray-400 font-bold"
                  >{{ h.horaInicio }} – {{ h.horaFin }}</span
                >
              </div>
              <p class="text-xs text-gray-400 mt-0.5">
                {{ h.aula ? `${h.aula.codigo} · ${h.aula.nombre}` : h.aulaId }}
                <span v-if="h.aula?.capacidad" class="ml-1 opacity-60"
                  >(cap. {{ h.aula.capacidad }})</span
                >
              </p>
            </div>
          </div>
          <div
            v-if="!readonly"
            class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Button
              @click="abrirEditar(h)"
              variant="text"
              rounded
              class="!text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200 !p-2"
            >
              <Pencil class="w-4 h-4" />
            </Button>
            <Button
              @click="confirmDeleteId = h.id ?? null"
              variant="text"
              rounded
              class="!text-red-400 hover:!text-red-600 !p-2"
            >
              <Trash2 class="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div
          v-for="(conflicto, cIdx) in getConflictosItem(h)"
          :key="cIdx"
          class="flex items-start gap-2 mt-2 p-2 bg-red-100/50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/30 animate-in fade-in slide-in-from-top-1"
        >
          <AlertTriangle class="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
          <span
            class="text-[10px] font-black text-red-700 dark:text-red-400 uppercase tracking-tight"
          >
            {{ conflicto.mensaje }}
          </span>
        </div>
      </div>
    </div>

    <Dialog
      v-model:visible="showDialog"
      :header="editandoId ? 'Editar bloque horario' : 'Agregar bloque horario'"
      :modal="true"
      :draggable="false"
      class="!w-[95vw] !max-w-[560px] custom-dialog"
    >
      <div class="space-y-5 py-4">
        <div
          v-if="conflictoError"
          class="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
        >
          <XCircle class="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span class="text-xs font-bold text-red-700 dark:text-red-400">{{
            conflictoError
          }}</span>
        </div>

        <div v-if="!editandoId" class="space-y-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
          >
            Sugerencias rápidas
          </label>
          <div class="grid grid-cols-2 gap-1.5">
            <button
              v-for="s in SUGERENCIAS"
              :key="s.label"
              @click="aplicarSugerencia(s)"
              type="button"
              class="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#333] bg-white dark:bg-[#1a1a1a] hover:border-gray-900 dark:hover:border-white hover:bg-gray-50 dark:hover:bg-[#222] transition-all text-left group"
            >
              <component
                :is="s.icono"
                class="w-4 h-4 text-gray-500 dark:text-gray-400 shrink-0"
              />
              <div class="min-w-0">
                <p
                  class="text-[10px] font-black text-gray-700 dark:text-gray-200 truncate"
                >
                  {{ s.label }}
                </p>
                <p class="text-[9px] text-gray-400">
                  {{ s.inicio }}–{{ s.fin }}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div class="space-y-3">
          <div>
            <div class="flex items-center justify-between mb-2">
              <label
                class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
                >Días *</label
              >
              <div v-if="!editandoId" class="flex flex-wrap gap-1.5">
                <button
                  @click="seleccionarTodosSemana"
                  type="button"
                  class="text-[9px] font-black px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-all"
                >
                  Lun–Vie
                </button>
                <button
                  @click="seleccionarLunesMieFri"
                  type="button"
                  class="text-[9px] font-black px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-all"
                >
                  L–M–V
                </button>
                <button
                  @click="seleccionarMarJue"
                  type="button"
                  class="text-[9px] font-black px-2 py-1 rounded-lg bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-all"
                >
                  M–J
                </button>
                <button
                  @click="limpiarDias"
                  type="button"
                  class="text-[9px] font-black px-2 py-1 rounded-lg text-gray-400 hover:text-red-500 transition-all"
                >
                  ✕
                </button>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="dia in diasSemana"
                :key="dia.value"
                type="button"
                @click="
                  editandoId
                    ? (diasSeleccionados = [dia.value])
                    : diasSeleccionados.includes(dia.value)
                      ? (diasSeleccionados = diasSeleccionados.filter(
                          (d) => d !== dia.value,
                        ))
                      : diasSeleccionados.push(dia.value)
                "
                :class="[
                  'px-3 py-2 rounded-xl border text-xs font-black transition-all',
                  diasSeleccionados.includes(dia.value)
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white shadow-md'
                    : 'bg-white dark:bg-[#1a1a1a] text-gray-500 dark:text-gray-400 border-gray-200 dark:border-[#333] hover:border-gray-400',
                ]"
              >
                {{ dia.label }}
              </button>
            </div>
            <div
              v-if="diasSeleccionados.length > 0"
              class="flex items-center gap-2 p-2 mt-1 bg-gray-50 dark:bg-white/5 rounded-lg"
            >
              <span
                class="text-[10px] font-black text-gray-500 dark:text-gray-400"
              >
                {{ diasSeleccionados.length }} día(s) ·
                {{ diasSeleccionados.map((d) => DIA_LABEL[d]).join(", ") }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
              >Hora inicio *</label
            >
            <Select
              v-model="form.horaInicio"
              :options="horasDisponibles"
              optionLabel="label"
              optionValue="value"
              placeholder="06:00"
              class="w-full !rounded-2xl"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
              >Hora fin *</label
            >
            <Select
              v-model="form.horaFin"
              :options="horasFinDisponibles"
              optionLabel="label"
              optionValue="value"
              placeholder="08:00"
              :disabled="!form.horaInicio"
              class="w-full !rounded-2xl"
            />
          </div>
        </div>

        <div
          v-if="horaError"
          class="text-red-500 text-[10px] font-black uppercase ml-1"
        >
          {{ horaError }}
        </div>

        <!-- Aula -->
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Aula *</label
          >
          <div
            v-if="!canLoadAulas"
            class="p-3 text-xs text-gray-400 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-dashed border-gray-200 dark:border-[#333]"
          >
            Selecciona días y franja horaria para ver aulas disponibles
          </div>
          <div
            v-else-if="loadingAulas"
            class="flex items-center gap-2 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
          >
            <Loader2 class="w-4 h-4 animate-spin text-gray-400" />
            <span class="text-xs text-gray-400">Cargando aulas...</span>
          </div>
          <div v-else>
            <Select
              v-model="form.aulaId"
              :options="opcionesAula"
              optionValue="id"
              placeholder="Seleccionar aula..."
              class="w-full !rounded-2xl"
            >
              <template #option="{ option }">
                <div
                  class="flex items-center justify-between gap-3 py-0.5 w-full"
                >
                  <div class="flex items-center gap-2">
                    <div
                      :class="[
                        'w-2 h-2 rounded-full shrink-0',
                        option.disponible ? 'bg-green-500' : 'bg-red-400',
                      ]"
                    />
                    <span class="font-bold text-sm"
                      >{{ option.codigo }} · {{ option.nombre }}</span
                    >
                    <span v-if="option.capacidad" class="text-xs text-gray-400"
                      >({{ option.capacidad }}p)</span
                    >
                  </div>
                  <span
                    v-if="!option.disponible"
                    class="text-[10px] text-red-500 font-bold truncate max-w-[130px]"
                  >
                    {{ option.cursoOcupante?.nombre }}
                    {{ option.cursoOcupante?.paralelo }}
                  </span>
                </div>
              </template>
              <template #value="{ value: val }">
                <span v-if="val">
                  {{ opcionesAula.find((a) => a.id === val)?.codigo }} ·
                  {{ opcionesAula.find((a) => a.id === val)?.nombre }}
                </span>
                <span v-else class="text-gray-400">Seleccionar aula...</span>
              </template>
            </Select>
            <div
              v-if="aulaOcupada"
              class="mt-2 flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700"
            >
              <AlertTriangle class="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span
                class="text-[10px] font-bold text-amber-700 dark:text-amber-400"
              >
                Aula ocupada por {{ aulaSeleccionada?.cursoOcupante?.nombre }}
                {{ aulaSeleccionada?.cursoOcupante?.paralelo }} ·
                {{ aulaSeleccionada?.cursoOcupante?.horaInicio }}–{{
                  aulaSeleccionada?.cursoOcupante?.horaFin
                }}
              </span>
            </div>
            <div v-else-if="form.aulaId" class="mt-2 flex items-center gap-2">
              <CheckCircle2 class="w-3.5 h-3.5 text-green-500" />
              <span class="text-[10px] font-bold text-green-600"
                >Aula disponible</span
              >
            </div>
          </div>
        </div>

        <div v-if="!editandoId" class="space-y-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
            >Vista previa: {{ horariosPreview.length }} bloque(s) a crear</label
          >
          <div
            class="grid grid-cols-2 gap-2 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-[#333]"
          >
            <div
              v-for="(h, idx) in horariosPreview"
              :key="idx"
              class="p-2 rounded-lg bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-[#222]"
            >
              <div class="text-xs font-bold text-gray-900 dark:text-white">
                {{ diasSemanaMap[h.diaSemana as keyof typeof diasSemanaMap] }}
              </div>
              <div class="text-[10px] text-gray-500 dark:text-gray-400">
                {{ h.horaInicio }} – {{ h.horaFin }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="showDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            :label="
              editandoId
                ? 'Actualizar'
                : `Crear ${horariosPreview.length} bloques`
            "
            :loading="loadingGuardar"
            :disabled="
              !form.aulaId ||
              !form.horaInicio ||
              !form.horaFin ||
              !!horaError ||
              (!editandoId && diasSeleccionados.length === 0)
            "
            @click="guardar"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl shadow-lg transition-all"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="showConfirmDelete"
      header="Confirmar eliminación"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[380px] custom-dialog"
    >
      <p class="text-gray-600 dark:text-gray-300 text-sm font-medium py-2">
        ¿Eliminar este bloque horario? Esta acción no se puede deshacer.
      </p>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="confirmDeleteId = null"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            label="Eliminar"
            :loading="loadingEliminar === confirmDeleteId"
            @click="() => confirmDeleteId && eliminar(confirmDeleteId)"
            class="!bg-red-600 hover:!bg-red-700 !text-white !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>
