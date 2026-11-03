<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { estudianteService } from "@/modules/estudiantes/services/estudianteService";
import type { Estudiante } from "@/modules/estudiantes/types";
import { env } from "@/core/config/env";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import {
  ArrowLeft,
  Edit2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Hash,
  BadgeCheck,
  BookOpen,
  User,
  Clock,
  GraduationCap,
  CreditCard,
  Eye,
  Venus,
  VenusAndMars,
  Mars,
} from "lucide-vue-next";
import { GENERO_LABEL } from "@/shared/constants/enums";
import QRCode from "qrcode";
import EditarMatriculaDialog from "@/modules/estudiantes/components/EditarMatriculaDialog.vue";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const estudiante = ref<Estudiante | null>(null);
const loading = ref(true);
const error = ref("");
const qrDataUrl = ref("");
const showQrDialog = ref(false);
const selectedMatricula = ref<any>(null);
const editMatriculaDialog = ref(false);

const apiBase = computed(() => env.apiBaseUrl.replace(/\/api\/?$/, ""));

const imageUrl = computed(() => {
  if (!estudiante.value?.imagen) return null;
  return `${apiBase.value}/${estudiante.value.imagen.replace(/\\/g, "/")}`;
});

const initials = computed(() => {
  if (!estudiante.value) return "?";
  const a = (estudiante.value.apellido?.charAt(0) || "").toUpperCase();
  const n = (estudiante.value.nombre?.charAt(0) || "").toUpperCase();
  return `${a}${n}`;
});

const fullName = computed(() => {
  if (!estudiante.value) return "";
  return [
    estudiante.value.apellido,
    estudiante.value.segundoApellido,
    estudiante.value.nombre,
  ]
    .filter(Boolean)
    .join(" ");
});

const generoLabel = computed(() => {
  if (!estudiante.value) return "";
  return GENERO_LABEL[estudiante.value.genero] || estudiante.value.genero;
});

const turnosLabels: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

const diasLabels: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
  DOMINGO: "Dom",
};

const getDocente = (p?: any) => {
  return p?.docente || p?.docentes || null;
};

const getHorarios = (p?: any) => {
  return p?.horarios || p?.horarios_curso || [];
};

const getFechaMatricula = (m?: any) => {
  return m?.fechaMatriculaRaw || m?.fechaMatricula || null;
};

const formatDate = (raw?: string) => {
  if (!raw) return "—";
  try {
    return new Date(raw).toLocaleDateString("es-BO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return raw;
  }
};

const formatTime = (t?: string) => t || "—";

const generateQr = async (text: string) => {
  try {
    qrDataUrl.value = await QRCode.toDataURL(text, {
      width: 140,
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });
  } catch {
    qrDataUrl.value = "";
  }
};

const fetchEstudiante = async () => {
  const id = route.params.id as string;
  if (!id) {
    error.value = "ID de estudiante no válido";
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const response = await estudianteService.getById(id);
    if (response.success) {
      estudiante.value = response.data;
      if (response.data.codigoQr) {
        generateQr(response.data.codigoQr);
      }
    } else {
      error.value = "Estudiante no encontrado";
    }
  } catch (e: any) {
    error.value =
      e.response?.data?.message || "Error al cargar datos del estudiante";
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.value,
      life: 5000,
    });
  } finally {
    loading.value = false;
  }
};

onMounted(fetchEstudiante);
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-700">
    <Button
      @click="router.push('/estudiantes')"
      variant="text"
      class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest !px-0 hover:!text-gray-700 dark:hover:!text-gray-200 !p-0 flex items-center gap-2"
    >
      <ArrowLeft class="w-4 h-4" />
      Volver a Estudiantes
    </Button>

    <div v-if="loading" class="space-y-6">
      <div
        class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 p-8"
      >
        <div class="flex items-center gap-6">
          <Skeleton shape="circle" size="4.5rem" class="!rounded-2xl" />
          <div class="flex-1 space-y-3">
            <Skeleton width="200px" height="1.5rem" />
            <Skeleton width="120px" height="0.875rem" />
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center py-20"
    >
      <div
        class="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mb-6"
      >
        <GraduationCap class="w-10 h-10 text-red-400" />
      </div>
      <h2 class="text-xl font-black text-gray-900 dark:text-white mb-2">
        Error
      </h2>
      <p class="text-gray-500 dark:text-gray-400 text-sm mb-6">{{ error }}</p>
      <Button
        @click="fetchEstudiante"
        label="Reintentar"
        class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !rounded-xl !px-6 !font-black"
      />
    </div>

    <template v-else-if="estudiante">
      <div
        class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden"
      >
        <div class="p-8">
          <div class="flex flex-col sm:flex-row items-start gap-6">
            <div class="shrink-0">
              <div
                v-if="imageUrl"
                class="w-20 h-20 rounded-2xl border-2 border-gray-100 dark:border-white/10 shadow-lg overflow-hidden bg-white"
              >
                <img
                  :src="imageUrl"
                  :alt="fullName"
                  class="w-full h-full object-cover"
                />
              </div>
              <div
                v-else
                class="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg"
              >
                <span class="text-2xl font-black text-white">{{
                  initials
                }}</span>
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-3 flex-wrap">
                    <h1
                      class="text-xl font-black text-gray-900 dark:text-white truncate"
                    >
                      {{ fullName }}
                    </h1>
                    <Tag
                      :value="estudiante.estado ? 'ACTIVO' : 'INACTIVO'"
                      :severity="estudiante.estado ? 'success' : 'secondary'"
                      class="!text-[9px] !font-black shrink-0"
                    />
                  </div>
                  <div
                    class="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1"
                  >
                    <span
                      v-if="estudiante.ci"
                      class="flex items-center gap-1.5"
                    >
                      <Hash class="w-3.5 h-3.5" /> {{ estudiante.ci }}
                    </span>
                    <span
                      v-if="estudiante.appUsuario"
                      class="flex items-center gap-1.5"
                    >
                      <User class="w-3.5 h-3.5" /> {{ estudiante.appUsuario }}
                    </span>
                  </div>
                </div>
                <Button
                  @click="router.push(`/estudiantes/editar/${estudiante.id}`)"
                  class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !rounded-xl shrink-0 whitespace-nowrap !min-w-[120px] !py-3"
                >
                  <template #icon><Edit2 class="w-4 h-4" /></template>
                  Editar
                </Button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-xl p-4 border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mb-2"
              >
                <Venus
                  v-if="estudiante.genero === 'FEMENINO'"
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
                <Mars
                  v-else-if="estudiante.genero === 'MASCULINO'"
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
                <VenusAndMars
                  v-else
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
              </div>
              <p
                class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Género
              </p>
              <p class="text-sm font-black text-gray-900 dark:text-white">
                {{ generoLabel }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-xl p-4 border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mb-2"
              >
                <Calendar
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
              </div>
              <p
                class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Nacimiento
              </p>
              <p class="text-sm font-black text-gray-900 dark:text-white">
                {{ formatDate(estudiante.fechaNacimientoRaw) }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-xl p-4 border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mb-2"
              >
                <GraduationCap
                  class="w-4 h-4 text-primary-600 dark:text-primary-400"
                />
              </div>
              <p
                class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Matrículas
              </p>
              <p class="text-sm font-black text-gray-900 dark:text-white">
                {{ estudiante.matriculas?.length || 0 }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-xl p-4 border border-gray-100 dark:border-white/5 flex flex-col items-center justify-center"
            >
              <p
                class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2"
              >
                Código QR
              </p>
              <div class="overflow-visible">
                <Button
                  @click="showQrDialog = true"
                  :disabled="!qrDataUrl"
                  class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !rounded-xl shrink-0 !min-w-max !whitespace-nowrap !py-2 !px-4"
                >
                  <template #icon><Eye class="w-4 h-4" /></template>
                  Mostrar QR
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div
            class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6"
          >
            <h3
              class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2"
            >
              <Mail class="w-4 h-4 text-primary-500" />
              Información de Contacto
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                class="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0"
                >
                  <Mail class="w-4 h-4 text-primary-500" />
                </div>
                <div class="min-w-0">
                  <p
                    class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                  >
                    Correo
                  </p>
                  <p
                    class="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ estudiante.correo || "—" }}
                  </p>
                </div>
              </div>
              <div
                class="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0"
                >
                  <Phone class="w-4 h-4 text-primary-500" />
                </div>
                <div class="min-w-0">
                  <p
                    class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                  >
                    Teléfono
                  </p>
                  <p class="text-xs font-bold text-gray-900 dark:text-white">
                    {{ estudiante.telefono || "—" }}
                  </p>
                </div>
              </div>
              <div
                v-if="estudiante.lugarNacimiento"
                class="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0"
                >
                  <MapPin class="w-4 h-4 text-primary-500" />
                </div>
                <div class="min-w-0">
                  <p
                    class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                  >
                    Nacimiento
                  </p>
                  <p
                    class="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ estudiante.lugarNacimiento }}
                  </p>
                </div>
              </div>
              <div
                class="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0"
                >
                  <BadgeCheck class="w-4 h-4 text-primary-500" />
                </div>
                <div class="min-w-0">
                  <p
                    class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                  >
                    Registro
                  </p>
                  <p
                    class="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ estudiante.creadoEn }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="estudiante.contactos?.length"
            class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6"
          >
            <h3
              class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2"
            >
              <Phone class="w-4 h-4 text-primary-500" />
              Contactos de Emergencia
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                v-for="c in estudiante.contactos"
                :key="c.id"
                class="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
              >
                <div
                  class="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0"
                >
                  <User class="w-4 h-4 text-primary-500" />
                </div>
                <div class="min-w-0">
                  <p
                    class="text-xs font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ c.nombreCompleto }}
                  </p>
                  <p class="text-[10px] text-gray-500 dark:text-gray-400">
                    {{ c.relacion }} · {{ c.telefono }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden"
          >
            <div class="p-6 pb-0">
              <h3
                class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2"
              >
                <GraduationCap class="w-4 h-4 text-primary-500" />
                Historial de Matrículas
              </h3>
            </div>
            <div v-if="!estudiante.matriculas?.length" class="p-12 text-center">
              <GraduationCap
                class="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600"
              />
              <p class="text-sm font-bold text-gray-500 dark:text-gray-400">
                Sin matrículas registradas
              </p>
            </div>
            <div v-else class="divide-y divide-gray-100 dark:divide-white/5">
              <div
                v-for="m in estudiante.matriculas"
                :key="m.id"
                class="p-6 hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors"
              >
                <div class="flex items-start justify-between gap-4 mb-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0"
                    >
                      <BookOpen
                        class="w-5 h-5 text-primary-600 dark:text-primary-400"
                      />
                    </div>
                    <div>
                      <p
                        class="text-sm font-black text-gray-900 dark:text-white"
                      >
                        {{ m.paralelo?.cursos?.nombre || "Curso" }}
                      </p>
                      <p class="text-[11px] text-gray-500 dark:text-gray-400">
                        {{ m.paralelo?.nombre }}
                        <span class="mx-1">·</span>
                        {{
                          turnosLabels[m.paralelo?.turno || ""] ||
                          m.paralelo?.turno
                        }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <Button
                      @click="
                        selectedMatricula = m;
                        editMatriculaDialog = true;
                      "
                      variant="text"
                      rounded
                      class="!w-7 !h-7 !p-0 !text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200"
                    >
                      <Edit2 class="w-3.5 h-3.5" />
                    </Button>
                    <Tag
                      :value="m.estado ? 'Activo' : 'Inactivo'"
                      :severity="m.estado ? 'success' : 'secondary'"
                      class="!text-[8px] !font-black"
                    />
                    <Tag
                      :value="m.tipoPago === 'CONTADO' ? 'Contado' : 'Mensual'"
                      severity="info"
                      class="!text-[8px] !font-black"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
                  <div
                    class="flex items-center gap-2.5 p-2.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5 sm:col-span-2"
                  >
                    <User class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <div class="min-w-0">
                      <p
                        class="text-[8px] font-black uppercase text-gray-400 tracking-wider"
                      >
                        Docente
                      </p>
                      <p
                        class="text-[11px] font-bold text-gray-700 dark:text-gray-300 truncate"
                      >
                        {{
                          getDocente(m.paralelo)
                            ? `${getDocente(m.paralelo).nombre} ${getDocente(m.paralelo).apellido}`
                            : "—"
                        }}
                      </p>
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-2.5 p-2.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
                  >
                    <Calendar class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <div class="min-w-0">
                      <p
                        class="text-[8px] font-black uppercase text-gray-400 tracking-wider"
                      >
                        Matriculado
                      </p>
                      <p
                        class="text-[11px] font-bold text-gray-700 dark:text-gray-300"
                      >
                        {{ formatDate(getFechaMatricula(m)) }}
                      </p>
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-2.5 p-2.5 bg-gray-50 dark:bg-white/[0.03] rounded-xl border border-gray-100 dark:border-white/5"
                  >
                    <CreditCard class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <div class="min-w-0">
                      <p
                        class="text-[8px] font-black uppercase text-gray-400 tracking-wider"
                      >
                        Pago
                      </p>
                      <p
                        class="text-[11px] font-bold text-gray-700 dark:text-gray-300"
                      >
                        {{ m.tipoPago === "CONTADO" ? "Contado" : "Mensual" }}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p
                    class="text-[9px] font-black uppercase tracking-wider text-gray-400 mb-3"
                  >
                    Horarios por Día
                  </p>
                  <div class="space-y-2">
                    <div
                      v-for="h in getHorarios(m.paralelo)"
                      :key="h.id"
                      class="flex items-center gap-3 bg-white dark:bg-white/5 rounded-xl px-4 py-3 border border-gray-100 dark:border-white/10"
                    >
                      <div
                        class="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0"
                      >
                        <Calendar
                          class="w-4 h-4 text-primary-600 dark:text-primary-400"
                        />
                      </div>
                      <div
                        class="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-2"
                      >
                        <div>
                          <p
                            class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                          >
                            Día
                          </p>
                          <p
                            class="text-sm font-bold text-gray-900 dark:text-white"
                          >
                            {{ diasLabels[h.diaSemana] || h.diaSemana }}
                          </p>
                        </div>
                        <div>
                          <p
                            class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                          >
                            Horario
                          </p>
                          <p
                            class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1"
                          >
                            <Clock
                              class="w-3.5 h-3.5 text-primary-400 shrink-0"
                            />
                            {{ formatTime(h.horaInicio) }} -
                            {{ formatTime(h.horaFin) }}
                          </p>
                        </div>
                        <div>
                          <p
                            class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                          >
                            Aula
                          </p>
                          <p
                            class="text-sm font-bold text-gray-900 dark:text-white"
                          >
                            {{
                              (h.aula || h.aulas)?.codigo ||
                              (h.aula || h.aulas)?.nombre ||
                              "—"
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div
            class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6"
          >
            <h3
              class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2"
            >
              <BadgeCheck class="w-4 h-4 text-primary-500" />
              Sistema
            </h3>
            <div class="space-y-3">
              <div>
                <p
                  class="text-[8px] font-black uppercase tracking-widest text-gray-400"
                >
                  Registrado
                </p>
                <p
                  class="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5 mt-0.5"
                >
                  <Calendar class="w-3 h-3 text-gray-400 shrink-0" />
                  {{ estudiante.creadoEn }}
                </p>
              </div>
              <div>
                <p
                  class="text-[8px] font-black uppercase tracking-widest text-gray-400"
                >
                  Actualizado
                </p>
                <p
                  class="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5 mt-0.5"
                >
                  <Calendar class="w-3 h-3 text-gray-400 shrink-0" />
                  {{ estudiante.actualizadoEn }}
                </p>
              </div>
              <div v-if="estudiante.creadoPorUser">
                <p
                  class="text-[8px] font-black uppercase tracking-widest text-gray-400"
                >
                  Registrado por
                </p>
                <p
                  class="text-xs font-bold text-gray-700 dark:text-gray-300 mt-0.5"
                >
                  {{ estudiante.creadoPorUser.nombreUsuario }}
                </p>
              </div>
              <div>
                <p
                  class="text-[8px] font-black uppercase tracking-widest text-gray-400"
                >
                  Usuario App
                </p>
                <p
                  class="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5 mt-0.5"
                >
                  <User class="w-3 h-3 text-gray-400 shrink-0" />
                  <span :class="estudiante.appUsuario ? '' : 'text-gray-400'">{{
                    estudiante.appUsuario || "No asignado"
                  }}</span>
                </p>
              </div>
            </div>
          </div>

          <div
            class="bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-700 dark:to-primary-900 rounded-3xl p-5 text-white"
          >
            <h3 class="text-sm font-black uppercase tracking-wider mb-1">
              ¿Nueva Matrícula?
            </h3>
            <p class="text-[11px] text-white/70 mb-4">
              Inscribe al estudiante en un nuevo curso.
            </p>
            <Button
              @click="router.push('/matricula')"
              class="!bg-white !text-primary-700 !border-none !font-black !text-xs !rounded-xl w-full"
              label="Ir a Matrícula"
            />
          </div>
        </div>
      </div>
    </template>

    <EditarMatriculaDialog
      v-model:visible="editMatriculaDialog"
      :matricula="selectedMatricula"
      @saved="fetchEstudiante"
    />

    <Dialog
      v-if="estudiante"
      v-model:visible="showQrDialog"
      modal
      header="Código QR"
      class="!w-80"
    >
      <div class="flex flex-col items-center gap-4 p-4">
        <img v-if="qrDataUrl" :src="qrDataUrl" alt="QR" class="w-48 h-48" />
        <p v-else class="text-sm text-gray-400">No disponible</p>
        <p
          class="text-[10px] font-mono font-black text-gray-900 dark:text-white break-all text-center"
        >
          {{ estudiante.codigoQr || "—" }}
        </p>
      </div>
    </Dialog>
  </div>
</template>
