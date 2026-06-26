<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import type { CursoForm } from "@/modules/cursos/types";
import { cursoService } from "@/modules/cursos/services/cursoService";
import { useToast } from "primevue/usetoast";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import RadioButton from "primevue/radiobutton";
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";
import GestorParalelos from "@/modules/cursos/components/GestorParalelos.vue";
import GestorHorarios from "@/modules/cursos/components/GestorHorarios.vue";
import {
  ArrowLeft,
  Save,
  BookOpen,
  GraduationCap,
  Info,
  DollarSign,
  Plus,
  X,
} from "lucide-vue-next";
import type { ServerErrors } from "@/modules/cursos/types";
import { useValidacionHorarios } from "@/modules/cursos/composables/useValidacionHorarios";

const router = useRouter();
const route = useRoute();
const toast = useToast();

const cursoId = computed(() => route.params.id as string);
const isEdit = computed(() => !!cursoId.value);

const cursoForm = ref<CursoForm>({
  nombre: "",
  descripcion: "",
  costo: 0,
  fechaInicio: null,
  fechaFin: null,
  modalidadId: "",
  programaId: "",
  periodoId: "",
  docenteId: "",
  docenteSearch: "",
  estado: true,
  paralelos: [],
  politicaCalificacion: { puntajeMinAprobacion: 51, asistenciaMinPct: 70 },
});

const cursoGuardadoId = ref<string | null>(null);

const submitted = ref(false);
const loading = ref(false);
const fetching = ref(false);
const serverErrors = ref<ServerErrors>({});

const { conflictos, tieneConflictos } = useValidacionHorarios(cursoForm);

const docentesOptions = ref<any[]>([]);
const loadingDocentes = ref(false);
const modalidades = ref<any[]>([]);
const programas = ref<any[]>([]);
const periodos = ref<any[]>([]);

const fechaInicioVal = ref<Date | null>(null);
const fechaFinVal = ref<Date | null>(null);

const fechaError = computed(() => {
  if (!fechaInicioVal.value || !fechaFinVal.value) return "";
  if (fechaFinVal.value <= fechaInicioVal.value)
    return "La fecha fin debe ser posterior a inicio";
  const minFin = new Date(fechaInicioVal.value);
  minFin.setMonth(minFin.getMonth() + 1);
  if (fechaFinVal.value < minFin) return "El curso debe durar al menos 1 mes";
  return "";
});

const costoError = computed(() => {
  if (cursoForm.value.costo < 0) return "El costo no puede ser negativo";
  return "";
});

const loadInitialData = async () => {
  try {
    const [modRes, progRes, perRes] = await Promise.all([
      cursoService.getModalidades(),
      cursoService.getProgramas(),
      cursoService.getPeriodos(),
    ]);
    modalidades.value = Array.isArray(modRes.data)
      ? modRes.data
      : (modRes.data as any).modalidades || [];
    programas.value = Array.isArray(progRes.data)
      ? progRes.data
      : (progRes.data as any).programas || [];
    periodos.value = Array.isArray(perRes.data)
      ? perRes.data
      : (perRes.data as any).periodos || [];
    await searchDocentes("");
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Error al cargar datos",
      life: 3000,
    });
  }
};

const searchDocentes = async (query: string) => {
  try {
    const res = await cursoService.getDocentes(query);
    const data = Array.isArray(res.data)
      ? res.data
      : (res.data as any).docentes || [];
    docentesOptions.value =
      data.map((d: any) => ({
        ...d,
        label: `${d.nombre} ${d.apellido} (${d.ci || "S/CI"}) ${d.especialidad ? "- " + d.especialidad : ""} ${d.correo ? "- " + d.correo : ""}`,
      })) || [];
  } catch {}
};

onMounted(async () => {
  await loadInitialData();
  if (isEdit.value) {
    fetching.value = true;
    try {
      const response = await cursoService.getById(cursoId.value);
      const curso = response.data;
      const paralelosForm = curso.paralelos.map((p) => ({
        id: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        turno: p.turno,
        capacidadMaxima: p.capacidadMaxima,
        docenteId: p.docente.id,
        docenteSearch: `${p.docente.nombre} ${p.docente.apellido} (${p.docente.ci || "S/CI"}) ${p.docente.especialidad ? "- " + p.docente.especialidad : ""} ${p.docente.correo ? "- " + p.docente.correo : ""}`,
        horarios: p.horarios.map((h) => ({
          aulaId: h.aulaId,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
        })),
        estado: p.estado,
      }));

      cursoForm.value = {
        id: curso.id,
        nombre: curso.nombre,
        descripcion: curso.descripcion || "",
        costo: curso.costo,
        fechaInicio: curso.fechaInicioRaw
          ? new Date(curso.fechaInicioRaw)
          : null,
        fechaFin: curso.fechaFinRaw ? new Date(curso.fechaFinRaw) : null,
        modalidadId: curso.modalidad.id,
        programaId: curso.programa.id,
        periodoId: curso.periodo.id,
        docenteId: curso.docente?.id || "",
        docenteSearch: curso.docente
          ? `${curso.docente.nombre} ${curso.docente.apellido}`
          : "",
        estado: curso.estado,
        paralelos: paralelosForm,
        politicaCalificacion: curso.politicaCalificacion
          ? {
              puntajeMinAprobacion:
                curso.politicaCalificacion.puntajeMinAprobacion,
              asistenciaMinPct: curso.politicaCalificacion.asistenciaMinPct,
            }
          : { puntajeMinAprobacion: 51, asistenciaMinPct: 70 },
      };
      cursoGuardadoId.value = curso.id;
      fechaInicioVal.value = cursoForm.value.fechaInicio;
      fechaFinVal.value = cursoForm.value.fechaFin;
      await searchDocentes("");
    } catch (error) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "No se pudo cargar el curso",
        life: 3000,
      });
      router.push("/cursos");
    } finally {
      fetching.value = false;
    }
  }
});

const saveCurso = async () => {
  submitted.value = true;
  serverErrors.value = {};

  const requiredFields = ["nombre", "modalidadId", "programaId", "periodoId"];

  const hasErrors = requiredFields.some(
    (field) => !cursoForm.value[field as keyof CursoForm],
  );

  const paralelosError = cursoForm.value.paralelos.length === 0;

  if (
    hasErrors ||
    paralelosError ||
    !fechaInicioVal.value ||
    !fechaFinVal.value ||
    fechaError.value ||
    costoError.value
  ) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail:
        "Complete todos los campos obligatorios (incluido al menos 1 paralelo)",
      life: 3000,
    });
    return;
  }

  loading.value = true;

  try {
    const dataToSend = {
      ...cursoForm.value,
      fechaInicio: fechaInicioVal.value,
      fechaFin: fechaFinVal.value,
    };

    if (isEdit.value) {
      await cursoService.update(cursoId.value, dataToSend);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Curso actualizado correctamente",
        life: 3000,
      });
      setTimeout(() => router.push("/cursos"), 2000);
    } else {
      const res = await cursoService.create(dataToSend);
      cursoGuardadoId.value = res.data.id;
      toast.add({
        severity: "success",
        summary: "Curso registrado",
        detail:
          "El curso fue registrado correctamente con sus paralelos y horarios.",
        life: 5000,
      });
      setTimeout(() => router.push("/cursos"), 2000);
    }
  } catch (error: any) {
    const err = error as {
      response?: {
        data?: {
          errors?: { path: string; message: string }[];
          message?: string;
        };
      };
    };
    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      serverErrors.value = err.response.data.errors.reduce(
        (acc: ServerErrors, curr) => {
          acc[curr.path] = curr.message;
          return acc;
        },
        {},
      );
    }
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al guardar curso",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const horariosSectionVisible = computed(
  () => cursoForm.value.paralelos.length > 0,
);

const onHorariosUpdated = (pIndex: number, updated: any) => {
  if (cursoForm.value.paralelos[pIndex]) {
    cursoForm.value.paralelos[pIndex].horarios = updated;
  }
};

const cancel = () => router.push("/cursos");

const saveAndNew = async () => {
  submitted.value = true;
  serverErrors.value = {};

  const requiredFields = ["nombre", "modalidadId", "programaId", "periodoId"];

  const hasErrors = requiredFields.some(
    (field) => !cursoForm.value[field as keyof CursoForm],
  );

  const paralelosError = cursoForm.value.paralelos.length === 0;

  if (
    hasErrors ||
    paralelosError ||
    !fechaInicioVal.value ||
    !fechaFinVal.value ||
    fechaError.value ||
    costoError.value
  ) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "Complete todos los campos obligatorios",
      life: 3000,
    });
    return;
  }

  loading.value = true;

  try {
    const dataToSend = {
      ...cursoForm.value,
      fechaInicio: fechaInicioVal.value,
      fechaFin: fechaFinVal.value,
    };

    await cursoService.create(dataToSend);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Curso registrado. Puede agregar otro.",
      life: 3000,
    });

    // Reset form
    cursoForm.value = {
      nombre: "",
      descripcion: "",
      costo: 0,
      fechaInicio: null,
      fechaFin: null,
      modalidadId: "",
      programaId: "",
      periodoId: "",
      docenteId: "",
      docenteSearch: "",
      estado: true,
      paralelos: [],
      politicaCalificacion: { puntajeMinAprobacion: 51, asistenciaMinPct: 70 },
    };
    fechaInicioVal.value = null;
    fechaFinVal.value = null;
    submitted.value = false;
    serverErrors.value = {};
    await searchDocentes("");
  } catch (error: any) {
    const err = error as {
      response?: {
        data?: {
          errors?: { path: string; message: string }[];
          message?: string;
        };
      };
    };
    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      serverErrors.value = err.response.data.errors.reduce(
        (acc: ServerErrors, curr) => {
          acc[curr.path] = curr.message;
          return acc;
        },
        {},
      );
    }
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al guardar curso",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const getFieldError = (field: string) => {
  return serverErrors.value[field] || "";
};

watch(fechaInicioVal, (newVal) => {
  cursoForm.value.fechaInicio = newVal;
});
watch(fechaFinVal, (newVal) => {
  cursoForm.value.fechaFin = newVal;
});
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div>
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          {{ isEdit ? "Edición de Curso" : "Registro de Curso" }}
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          {{
            isEdit
              ? "Modifique los datos del curso"
              : "Complete el formulario para registrar un nuevo curso"
          }}
        </p>
      </div>
      <Button
        @click="cancel"
        variant="text"
        class="!p-3 !rounded-xl !text-gray-600 dark:!text-gray-400 hover:!bg-gray-100 dark:hover:!bg-[#222] whitespace-nowrap shrink-0 min-w-max flex items-center gap-2"
      >
        <ArrowLeft class="w-5 h-5" /><span class="font-bold">Volver</span>
      </Button>
    </header>

    <div v-if="fetching" class="p-8 space-y-6">
      <Skeleton width="100%" height="3rem" borderRadius="1rem" />
      <Skeleton width="100%" height="3rem" borderRadius="1rem" />
      <Skeleton width="100%" height="3rem" borderRadius="1rem" />
    </div>

    <div
      v-else
      class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden transition-all duration-500"
    >
      <div
        class="p-6 border-b border-gray-50 dark:border-white/5 bg-gradient-to-r from-gray-50/50 to-white dark:from-[#1a1a1a] dark:to-[#161616]"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl bg-gray-900 dark:bg-white flex items-center justify-center shadow-lg"
          >
            <GraduationCap class="w-6 h-6 text-white dark:text-gray-900" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider leading-none mb-1"
            >
              {{ isEdit ? "Formulario de Edición" : "Formulario de Registro" }}
            </h2>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest"
            >
              {{
                isEdit
                  ? "Actualice la información del curso"
                  : "Ingrese los datos del nuevo curso"
              }}
            </p>
          </div>
        </div>
      </div>

      <div class="p-8 space-y-12">
        <!-- Sección 1: Información General -->
        <div class="space-y-8">
          <div class="flex items-center gap-3">
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
            <h3
              class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
            >
              Información del Curso
            </h3>
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <!-- Nombre (Ancho completo) -->
            <div class="md:col-span-2 flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Nombre del Curso *</label
              >
              <div class="relative flex items-center group">
                <BookOpen class="absolute left-4 w-4 h-4 text-gray-400 z-10" />
                <InputText
                  v-model="cursoForm.nombre"
                  placeholder="Ej: Especialidad en Desarrollo de Software"
                  class="w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
                />
              </div>
              <small
                v-if="getFieldError('nombre')"
                class="text-red-500 text-[10px] font-black uppercase ml-1"
                >{{ getFieldError("nombre") }}</small
              >
            </div>

            <!-- Programa -->
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Programa Académico *</label
              >
              <Select
                v-model="cursoForm.programaId"
                :options="programas"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccionar programa..."
                class="w-full !rounded-2xl"
                :class="{ 'p-invalid': getFieldError('programaId') }"
              />
              <small
                v-if="getFieldError('programaId')"
                class="text-red-500 ml-1"
                >{{ getFieldError("programaId") }}</small
              >
            </div>

            <!-- Periodo -->
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Periodo *</label
              >
              <Select
                v-model="cursoForm.periodoId"
                :options="periodos"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccionar periodo..."
                class="w-full !rounded-2xl"
                :class="{ 'p-invalid': getFieldError('periodoId') }"
              />
              <small
                v-if="getFieldError('periodoId')"
                class="text-red-500 ml-1"
                >{{ getFieldError("periodoId") }}</small
              >
            </div>

            <!-- Costo -->
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Inversión (Bs) *</label
              >
              <div class="relative flex items-center group">
                <DollarSign
                  class="absolute left-4 w-4 h-4 text-gray-400 z-10"
                />
                <InputNumber
                  v-model="cursoForm.costo"
                  :min="0"
                  class="w-full"
                  inputClass="!pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
                  :class="{ 'p-invalid': getFieldError('costo') }"
                />
              </div>
              <small v-if="getFieldError('costo')" class="text-red-500 ml-1">{{
                getFieldError("costo")
              }}</small>
            </div>

            <!-- Modalidad -->
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Modalidad *</label
              >
              <div class="flex items-center gap-6 py-4">
                <div
                  v-for="mod in modalidades"
                  :key="mod.id"
                  class="flex items-center gap-2"
                >
                  <RadioButton
                    v-model="cursoForm.modalidadId"
                    :inputId="'mod-' + mod.id"
                    :value="mod.id"
                  />
                  <label
                    :for="'mod-' + mod.id"
                    class="text-sm font-medium text-gray-700 dark:text-gray-300"
                    >{{ mod.nombre }}</label
                  >
                </div>
              </div>
              <small
                v-if="getFieldError('modalidadId')"
                class="text-red-500 ml-1"
                >{{ getFieldError("modalidadId") }}</small
              >
            </div>

            <!-- Fechas -->
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Fecha de Inicio *</label
              >
              <DatePicker
                v-model="fechaInicioVal"
                dateFormat="dd/mm/yy"
                class="w-full"
                inputClass="!py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
                :class="{ 'p-invalid': getFieldError('fechaInicio') }"
              />
              <small
                v-if="getFieldError('fechaInicio')"
                class="text-red-500 ml-1"
                >{{ getFieldError("fechaInicio") }}</small
              >
            </div>

            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Fecha de Finalización *</label
              >
              <DatePicker
                v-model="fechaFinVal"
                dateFormat="dd/mm/yy"
                class="w-full"
                inputClass="!py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
              />
              <small
                v-if="fechaError"
                class="text-red-500 text-[10px] font-black uppercase ml-1"
                >{{ fechaError }}</small
              >
            </div>
          </div>
        </div>

        <!-- Sección 2: Paralelos y Docentes -->
        <div class="space-y-8">
          <GestorParalelos
            :paralelos="cursoForm.paralelos"
            :docentesOptions="docentesOptions"
            :loadingDocentes="loadingDocentes"
            @updated="cursoForm.paralelos = $event"
            @filter-docentes="searchDocentes"
          />
        </div>

        <!-- Sección de horarios por paralelo/turno -->
        <div v-if="cursoForm.paralelos.length > 0" class="space-y-8">
          <div class="flex items-center gap-3">
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
            <h3
              class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
            >
              Horarios por Turno
            </h3>
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          </div>

          <div
            class="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
          >
            <Info class="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <p class="text-xs text-blue-700 dark:text-blue-300 font-medium">
              Configure los horarios para cada paralelo/turno. Seleccione el
              aula para cada día.
            </p>
          </div>

          <!-- Tabs o secciones por paralelo -->
          <div class="space-y-6">
            <div
              v-for="(paralelo, pIndex) in cursoForm.paralelos"
              :key="pIndex"
              class="border border-gray-200 dark:border-[#333] rounded-2xl overflow-hidden"
            >
              <div
                class="bg-gray-50 dark:bg-[#1a1a1a] px-6 py-4 border-b border-gray-200 dark:border-[#333] flex items-center gap-3"
              >
                <div
                  class="w-8 h-8 rounded-lg bg-gray-900 dark:bg-white flex items-center justify-center"
                >
                  <span
                    class="text-white dark:text-gray-900 font-black text-xs"
                    >{{ paralelo.codigo }}</span
                  >
                </div>
                <div>
                  <h4 class="font-black text-sm text-gray-900 dark:text-white">
                    {{ paralelo.nombre }}
                  </h4>
                  <p class="text-[10px] text-gray-400 font-bold">
                    {{ paralelo.horarios.length }} horario(s) configurado(s)
                  </p>
                </div>
              </div>
              <div class="p-6">
                <GestorHorarios
                  :paraleloId="paralelo.id"
                  :initialHorarios="paralelo.horarios"
                  :paraleloNombre="paralelo.nombre"
                  :turnoSeleccionado="paralelo.turno"
                  :readonly="!horariosSectionVisible"
                  :conflictos="conflictos"
                  @updated="onHorariosUpdated(pIndex, $event)"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-8">
          <div class="flex items-center gap-3">
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
            <h3
              class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
            >
              Política de Calificación
            </h3>
            <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Puntaje Mínimo de Aprobación (%) *</label
              >
              <InputNumber
                v-model="cursoForm.politicaCalificacion.puntajeMinAprobacion"
                :min="0"
                :max="100"
                suffix="%"
                class="w-full"
                inputClass="!py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
              />
            </div>
            <div class="flex flex-col gap-2.5">
              <label
                class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                >Asistencia Mínima Requerida (%) *</label
              >
              <InputNumber
                v-model="cursoForm.politicaCalificacion.asistenciaMinPct"
                :min="0"
                :max="100"
                suffix="%"
                class="w-full"
                inputClass="!py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
              />
            </div>
          </div>
        </div>
      </div>

      <div
        class="border-t border-gray-100 dark:border-white/5 p-8 bg-gray-50/30 dark:bg-white/[0.02] flex flex-col-reverse sm:flex-row items-center justify-between gap-4"
      >
        <Button
          @click="cancel"
          variant="text"
          class="!text-gray-400 hover:!text-gray-600 dark:hover:!text-gray-300 !font-bold !text-sm !px-6 !py-3 !rounded-xl transition-all order-2 sm:order-1"
        >
          <X class="w-4 h-4 mr-2" />
          Cancelar
        </Button>

        <div class="flex items-center gap-3 order-1 sm:order-2">
          <Button
            v-if="!isEdit"
            @click="saveAndNew"
            :loading="loading"
            variant="outlined"
            class="!border-gray-300 dark:!border-gray-600 !text-gray-700 dark:!text-gray-300 !font-bold !text-sm !px-6 !py-3 !rounded-xl hover:!bg-gray-100 dark:hover:!bg-[#222] transition-all flex items-center gap-2"
          >
            <Plus v-if="!loading" class="w-4 h-4" />
            Guardar y Nuevo
          </Button>

          <Button
            @click="saveCurso"
            :loading="loading"
            :disabled="tieneConflictos"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-bold !text-sm !px-8 !py-3 !rounded-xl shadow-lg hover:shadow-xl hover:!scale-[1.02] transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <Save v-if="!loading" class="w-4 h-4" />
            <span>{{ isEdit ? "Guardar Cambios" : "Guardar Curso" }}</span>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
