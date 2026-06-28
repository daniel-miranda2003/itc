<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { docenteService } from "@/modules/docentes/services/docenteService";
import type { DocenteDetalle, ParaleloDetalle } from "@/modules/docentes/types";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import { useToast } from "primevue/usetoast";
import {
  ArrowLeft,
  BookOpen,
  Users,
  Calendar,
  Mail,
  Phone,
  Briefcase,
  Award,
  FileText,
} from "lucide-vue-next";
import {
  TURNO_LABEL,
  DIA_LABEL,
  TIPO_ACTIVIDAD_LABEL,
} from "@/shared/constants/enums";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const detalle = ref<DocenteDetalle | null>(null);
const loading = ref(true);
const activeTab = ref("0");

const docente = computed(() => detalle.value?.docente);
const resumen = computed(() => detalle.value?.resumen);
const paralelos = computed(() => detalle.value?.paralelos ?? []);
const actividades = computed(() => detalle.value?.actividades ?? []);

const initials = computed(() => {
  if (!docente.value) return "?";
  return (docente.value.nombre?.charAt(0) ?? "").toUpperCase();
});

const fullName = computed(() => {
  if (!docente.value) return "";
  return [
    docente.value.nombre,
    docente.value.apellido,
    docente.value.segundoApellido,
  ]
    .filter(Boolean)
    .join(" ");
});

onMounted(async () => {
  const id = route.params.id as string;
  if (!id) {
    router.push("/docentes");
    return;
  }
  try {
    const response = await docenteService.getDetalle(id);
    detalle.value = response.data;
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error.response?.data?.message || "Error al cargar detalle del docente",
      life: 3000,
    });
    router.push("/docentes");
  } finally {
    loading.value = false;
  }
});

const goBack = () => {
  router.push("/docentes");
};

const formatHorarios = (horarios: ParaleloDetalle["horarios"]) => {
  const dias = [
    ...new Set(horarios.map((h) => DIA_LABEL[h.diaSemana] || h.diaSemana)),
  ];
  const horas =
    horarios.length > 0
      ? `${horarios[0].horaInicio} - ${horarios[0].horaFin}`
      : "";
  return { dias: dias.join(", "), horas };
};
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <div v-if="loading">
      <div class="flex items-center gap-4 mb-8">
        <Skeleton shape="circle" size="4rem" />
        <div class="space-y-2">
          <Skeleton width="250px" height="1.5rem" />
          <Skeleton width="180px" height="1rem" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div
          v-for="i in 4"
          :key="i"
          class="p-6 rounded-2xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <Skeleton width="60%" height="0.8rem" class="mb-3" />
          <Skeleton width="40%" height="2rem" />
        </div>
      </div>
      <div
        class="rounded-2xl border border-gray-100 dark:border-[#262626] p-6"
        style="background: var(--color-background-primary)"
      >
        <Skeleton width="100%" height="200px" />
      </div>
    </div>

    <template v-else-if="docente">
      <header class="flex flex-col gap-6">
        <button
          @click="goBack"
          class="flex items-center gap-2 text-sm font-bold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-fit"
        >
          <ArrowLeft class="w-4 h-4" />
          Volver a Docentes
        </button>

        <div class="flex flex-col md:flex-row md:items-center gap-6">
          <div
            class="w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl shrink-0"
            :class="
              docente.estado
                ? 'bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            {{ initials }}
          </div>
          <div class="flex-1">
            <div class="flex items-center gap-3 flex-wrap">
              <h1
                class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
              >
                {{ fullName }}
              </h1>
              <Tag
                :value="docente.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="docente.estado ? 'success' : 'secondary'"
                class="!text-[10px] !font-black"
              />
            </div>
            <p
              class="text-gray-500 dark:text-gray-400 font-medium mt-1 flex items-center gap-2 flex-wrap"
            >
              <span class="flex items-center gap-1">
                <Mail class="w-3.5 h-3.5" />
                {{ docente.correo || "Sin correo" }}
              </span>
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <span class="flex items-center gap-1">
                <Phone class="w-3.5 h-3.5" />
                {{ docente.telefono || "Sin teléfono" }}
              </span>
              <span
                v-if="docente.especialidad"
                class="text-gray-300 dark:text-gray-600"
                >·</span
              >
              <span v-if="docente.especialidad" class="flex items-center gap-1">
                <Briefcase class="w-3.5 h-3.5" />
                {{ docente.especialidad }}
              </span>
              <span
                v-if="docente.gradoAcademico"
                class="text-gray-300 dark:text-gray-600"
                >·</span
              >
              <span
                v-if="docente.gradoAcademico"
                class="flex items-center gap-1"
              >
                <Award class="w-3.5 h-3.5" />
                {{ docente.gradoAcademico }}
              </span>
            </p>
          </div>
        </div>
      </header>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          class="p-5 rounded-2xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <BookOpen
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Cursos</span
            >
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">
            {{ resumen?.totalParalelos ?? 0 }}
          </p>
          <p class="text-xs font-medium text-gray-400 mt-1">
            Paralelos asignados
          </p>
        </div>

        <div
          class="p-5 rounded-2xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <Users class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Estudiantes</span
            >
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">
            {{ resumen?.totalEstudiantes ?? 0 }}
          </p>
          <p class="text-xs font-medium text-gray-400 mt-1">En sus paralelos</p>
        </div>

        <div
          class="p-5 rounded-2xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <FileText
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Actividades</span
            >
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">
            {{ resumen?.totalActividades ?? 0 }}
          </p>
          <p class="text-xs font-medium text-gray-400 mt-1">
            {{ resumen?.actividadesPublicadas ?? 0 }} publicadas
          </p>
        </div>

        <div
          class="p-5 rounded-2xl border border-gray-100 dark:border-[#262626]"
          style="background: var(--color-background-primary)"
        >
          <div class="flex items-center gap-3 mb-3">
            <div
              class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 flex items-center justify-center"
            >
              <Calendar
                class="w-5 h-5 text-primary-600 dark:text-primary-400"
              />
            </div>
            <span
              class="text-[10px] font-black uppercase tracking-widest text-gray-400"
              >Registro</span
            >
          </div>
          <p class="text-lg font-black text-gray-900 dark:text-white">
            {{ docente.creadoEn }}
          </p>
          <p class="text-xs font-medium text-gray-400 mt-1">
            Fecha de registro
          </p>
        </div>
      </div>

      <div
        class="rounded-2xl border border-gray-100 dark:border-[#262626] overflow-hidden"
        style="background: var(--color-background-primary)"
      >
        <Tabs v-model:value="activeTab">
          <TabList
            class="!border-b !border-gray-100 dark:!border-[#262626] !px-6 !pt-4"
          >
            <Tab value="0" class="!font-black !text-sm !px-4 !py-3">
              <div class="flex items-center gap-2">
                <BookOpen class="w-4 h-4" />
                Cursos y Paralelos
                <span
                  class="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 font-black"
                  >{{ paralelos.length }}</span
                >
              </div>
            </Tab>
            <Tab value="1" class="!font-black !text-sm !px-4 !py-3">
              <div class="flex items-center gap-2">
                <FileText class="w-4 h-4" />
                Actividades
                <span
                  class="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 font-black"
                  >{{ actividades.length }}</span
                >
              </div>
            </Tab>
          </TabList>

          <TabPanels class="!p-0">
            <TabPanel value="0" class="!p-0">
              <div
                v-if="paralelos.length === 0"
                class="flex flex-col items-center justify-center py-16 px-4 text-center"
              >
                <div
                  class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
                >
                  <BookOpen class="w-10 h-10 text-gray-400" />
                </div>
                <h3
                  class="text-lg font-black text-gray-900 dark:text-white mb-2"
                >
                  Sin cursos asignados
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                  Este docente no tiene cursos o paralelos asignados
                  actualmente.
                </p>
              </div>
              <div v-else class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr
                      class="border-b border-gray-100 dark:border-[#262626]"
                      style="background: var(--color-background-secondary)"
                    >
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-6 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Paralelo
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Curso
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Turno
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Horarios
                      </th>
                      <th
                        class="text-center text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Estud.
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Periodo
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="p in paralelos"
                      :key="p.id"
                      class="border-b border-gray-50 dark:border-[#1f1f1f] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <td class="px-6 py-4">
                        <div class="flex items-center gap-2">
                          <div
                            class="w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0 bg-primary-50 dark:bg-primary-900/10 text-primary-600 dark:text-primary-400"
                          >
                            {{ p.codigo }}
                          </div>
                          <div>
                            <p
                              class="font-black text-sm text-gray-900 dark:text-white"
                            >
                              {{ p.nombre }}
                            </p>
                            <p class="text-[10px] font-bold text-gray-400">
                              {{ p.codigo }}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-4">
                        <p
                          class="font-bold text-sm text-gray-900 dark:text-white"
                        >
                          {{ p.cursoNombre }}
                        </p>
                        <p class="text-[10px] font-bold text-gray-400">
                          {{ p.modalidad }} · {{ p.programa }}
                        </p>
                      </td>
                      <td class="px-4 py-4">
                        <Tag
                          :value="TURNO_LABEL[p.turno] || p.turno"
                          class="!text-[9px] !font-black !bg-primary-50 dark:!bg-primary-900/20 !text-primary-700 dark:!text-primary-300"
                        />
                      </td>
                      <td class="px-4 py-4">
                        <div
                          v-if="p.horarios.length > 0"
                          class="flex flex-col gap-0.5"
                        >
                          <span class="text-[10px] font-bold text-gray-500">{{
                            formatHorarios(p.horarios).dias
                          }}</span>
                          <span class="text-[10px] font-bold text-gray-400">{{
                            formatHorarios(p.horarios).horas
                          }}</span>
                        </div>
                        <span v-else class="text-[10px] font-bold text-gray-400"
                          >Sin horarios</span
                        >
                      </td>
                      <td class="px-4 py-4 text-center">
                        <span
                          class="font-black text-sm text-gray-900 dark:text-white"
                          >{{ p.estudiantesCount }}</span
                        >
                      </td>
                      <td class="px-4 py-4">
                        <span class="text-[11px] font-bold text-gray-500">{{
                          p.periodo
                        }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </TabPanel>

            <TabPanel value="1" class="!p-0">
              <div
                v-if="actividades.length === 0"
                class="flex flex-col items-center justify-center py-16 px-4 text-center"
              >
                <div
                  class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
                >
                  <FileText class="w-10 h-10 text-gray-400" />
                </div>
                <h3
                  class="text-lg font-black text-gray-900 dark:text-white mb-2"
                >
                  Sin actividades
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                  Este docente no ha creado actividades académicas todavía.
                </p>
              </div>
              <div v-else class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr
                      class="border-b border-gray-100 dark:border-[#262626]"
                      style="background: var(--color-background-secondary)"
                    >
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-6 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Actividad
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Tipo
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Paralelo
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Fecha Entrega
                      </th>
                      <th
                        class="text-left text-[10px] font-black uppercase tracking-widest px-4 py-4"
                        style="color: var(--color-text-tertiary)"
                      >
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="a in actividades"
                      :key="a.id"
                      class="border-b border-gray-50 dark:border-[#1f1f1f] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <td class="px-6 py-4">
                        <p
                          class="font-black text-sm text-gray-900 dark:text-white"
                        >
                          {{ a.titulo }}
                        </p>
                        <p
                          v-if="a.descripcion"
                          class="text-[10px] font-bold text-gray-400 line-clamp-1"
                        >
                          {{ a.descripcion }}
                        </p>
                      </td>
                      <td class="px-4 py-4">
                        <Tag
                          :value="TIPO_ACTIVIDAD_LABEL[a.tipo] || a.tipo"
                          class="!text-[9px] !font-black !bg-primary-50 dark:!bg-primary-900/20 !text-primary-700 dark:!text-primary-300"
                        />
                      </td>
                      <td class="px-4 py-4">
                        <span
                          class="text-sm font-bold text-gray-900 dark:text-white"
                          >{{ a.paraleloNombre }}</span
                        >
                        <span class="text-[10px] font-bold text-gray-400 ml-1"
                          >({{ a.paraleloCodigo }})</span
                        >
                      </td>
                      <td class="px-4 py-4">
                        <span class="text-[11px] font-bold text-gray-500">{{
                          a.fechaEntrega
                            ? new Date(a.fechaEntrega).toLocaleDateString()
                            : "—"
                        }}</span>
                      </td>
                      <td class="px-4 py-4">
                        <Tag
                          :value="a.publicada ? 'Publicada' : 'Borrador'"
                          :severity="a.publicada ? 'success' : 'secondary'"
                          class="!text-[9px] !font-black"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </template>
  </div>
</template>
