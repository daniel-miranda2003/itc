<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { cursoService } from "@/modules/cursos/services/cursoService";
import type {
  Horario,
  HorarioForm,
  AulaDisponibilidad,
} from "@/modules/cursos/types";
import Button from "primevue/button";
import Select from "primevue/select";
import Dialog from "primevue/dialog";
import Checkbox from "primevue/checkbox";
import {
  Clock,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
} from "lucide-vue-next";

const props = defineProps<{
  cursoId: string;
  readonly?: boolean;
  turnoSeleccionado?: string;
}>();

const emit = defineEmits<{ (e: "updated"): void }>();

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
    diasSeleccionados.value.length > 0,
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
      const diaAVerificar = diasSeleccionados.value[0];

      const res = await cursoService.disponibilidadAulas({
        diaSemana: diaAVerificar,
        horaInicio: form.value.horaInicio,
        horaFin: form.value.horaFin,
        horarioId: editandoId.value ?? undefined,
        cursoId: props.cursoId,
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

const seleccionarTodosSemana = () => {
  diasSeleccionados.value = [
    "LUNES",
    "MARTES",
    "MIERCOLES",
    "JUEVES",
    "VIERNES",
  ];
};

const limpiarDias = () => {
  diasSeleccionados.value = [];
};

const cargarHorarios = async () => {
  loadingHorarios.value = true;
  try {
    const res = await cursoService.listarHorarios(props.cursoId);
    // Filtrar por turno si está especificado
    if (props.turnoSeleccionado) {
      horarios.value = res.data.filter(
        (h: any) => h.turno === props.turnoSeleccionado,
      );
    } else {
      horarios.value = res.data;
    }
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
  diasSeleccionados.value = [];
  conflictoError.value = null;
  aulas.value = [];
  showDialog.value = true;
  cargarAulas();
};

const guardar = async () => {
  if (editandoId.value) {
    // Modo edición: solo un horario
    if (
      !form.value.aulaId ||
      !form.value.horaInicio ||
      !form.value.horaFin ||
      horaError.value
    )
      return;
    loadingGuardar.value = true;
    conflictoError.value = null;
    try {
      await cursoService.actualizarHorario(
        props.cursoId,
        editandoId.value,
        form.value,
      );
      showDialog.value = false;
      await cargarHorarios();
      emit("updated");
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
    // Crear múltiples horarios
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
      // Crear un horario por cada día seleccionado
      for (const dia of diasSeleccionados.value) {
        await cursoService.crearHorario(props.cursoId, {
          aulaId: form.value.aulaId,
          diaSemana: dia as any,
          horaInicio: form.value.horaInicio,
          horaFin: form.value.horaFin,
        });
      }
      showDialog.value = false;
      await cargarHorarios();
      emit("updated");
    } catch (err: any) {
      const data = err?.response?.data;
      if (err?.response?.status === 409 && data?.detalle) {
        conflictoError.value = `Conflicto: ${data.detalle.cursoConflicto} · ${data.detalle.horaInicioConflicto}–${data.detalle.horaFinConflicto}`;
      } else {
        conflictoError.value = data?.message ?? "Error al guardar los horarios";
      }
    } finally {
      loadingGuardar.value = false;
    }
  }
};

const eliminar = async (id: string) => {
  loadingEliminar.value = id;
  try {
    await cursoService.eliminarHorario(props.cursoId, id);
    confirmDeleteId.value = null;
    await cargarHorarios();
    emit("updated");
  } finally {
    loadingEliminar.value = null;
  }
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
        <span>Agregar bloque</span>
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
      class="p-8 text-center border-2 border-dashed border-gray-200 dark:border-[#333] rounded-2xl"
    >
      <Clock class="w-8 h-8 text-gray-300 mx-auto mb-2" />
      <p class="text-sm text-gray-400 font-bold">Sin horarios asignados</p>
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="h in horarios"
        :key="h.id"
        class="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#262626] group hover:border-gray-300 dark:hover:border-[#444] transition-all"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center shrink-0"
          >
            <Clock class="w-5 h-5 text-white dark:text-gray-900" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-black text-sm text-gray-900 dark:text-white">{{
                DIA_LABEL[h.diaSemana] ?? h.diaSemana
              }}</span>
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

        <!-- Seleccionar días (modo múltiple) -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
              >Días de la semana *</label
            >
            <div class="flex gap-2">
              <button
                @click="seleccionarTodosSemana"
                class="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Todos
              </button>
              <span class="text-[10px] text-gray-400">·</span>
              <button
                @click="limpiarDias"
                class="text-[10px] font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                Limpiar
              </button>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div
              v-for="dia in diasSemana"
              :key="dia.value"
              class="flex items-center gap-2 p-2 rounded-lg border border-gray-200 dark:border-[#333] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors"
              @click="
                diasSeleccionados.includes(dia.value)
                  ? (diasSeleccionados = diasSeleccionados.filter(
                      (d) => d !== dia.value,
                    ))
                  : diasSeleccionados.push(dia.value)
              "
            >
              <Checkbox
                :model-value="diasSeleccionados.includes(dia.value)"
                :binary="true"
                class="!rounded-md"
              />
              <label class="text-xs font-bold cursor-pointer">{{
                dia.label
              }}</label>
            </div>
          </div>
          <div
            v-if="diasSeleccionados.length > 0"
            class="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
          >
            <p class="text-[10px] font-bold text-blue-700 dark:text-blue-400">
              {{ diasSeleccionados.length }} día(s) seleccionado(s)
            </p>
          </div>
        </div>

        <!-- Horarios -->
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

        <!-- Preview de horarios a crear -->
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
