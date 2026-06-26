<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { perfilService } from "@/modules/perfil/services/perfilService";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import type { UserDevice } from "@/modules/perfil/types";
import { usePasswordValidation } from "@/shared/composables/usePasswordValidation";
import PasswordStrength from "@/shared/components/PasswordStrength.vue";
import {
  User,
  Mail,
  Monitor,
  Smartphone,
  Eye,
  EyeOff,
  BadgeCheck,
  Shield,
  Calendar,
  MapPin,
  BookOpen,
  GraduationCap,
  Phone,
  IdCard,
} from "lucide-vue-next";

const toast = useToast();
const authStore = useAuthStore();

const profile = computed(() => authStore.currentUser as any);
const devices = ref<UserDevice[]>([]);
const loading = ref(false);

const profileForm = ref({
  nombre: "",
  apellido: "",
  segundoApellido: "",
  ci: "",
  fechaNacimiento: null as Date | null,
  lugarNacimiento: "",
  genero: "",
  especialidad: "",
  gradoAcademico: "",
  correo: "",
  telefono: "",
});
const passwordForm = ref({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const editDialog = ref(false);
const passwordDialog = ref(false);
const submitted = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const showCurrentPassword = ref(false);

const passwordNewRules = usePasswordValidation(
  computed(() => passwordForm.value.newPassword),
);

const generoOptions = [
  { label: "Masculino", value: "MASCULINO" },
  { label: "Femenino", value: "FEMENINO" },
  { label: "Otro", value: "OTRO" },
];

const initials = computed(() => {
  if (profile.value?.nombre && profile.value?.apellido)
    return `${profile.value.nombre[0]}${profile.value.apellido[0]}`.toUpperCase();
  if (profile.value?.nombreUsuario) {
    return profile.value.nombreUsuario
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  return "?";
});

const errors = computed(() => {
  const e: Record<string, string> = {};
  const f = profileForm.value;
  if (!f.nombre || f.nombre.length < 2)
    e.nombre = "El nombre debe tener al menos 2 caracteres";
  if (!f.apellido || f.apellido.length < 2)
    e.apellido = "El apellido debe tener al menos 2 caracteres";
  if (!f.ci) e.ci = "La cédula de identidad es requerida";
  if (f.correo && !f.correo.includes("@"))
    e.correo = "Correo electrónico inválido";
  return e;
});

const canSave = computed(() => Object.keys(errors.value).length === 0);

const canChangePassword = computed(() => {
  return (
    passwordForm.value.currentPassword &&
    passwordForm.value.newPassword &&
    passwordNewRules.isValid.value &&
    passwordForm.value.newPassword === passwordForm.value.confirmPassword
  );
});

const passwordMatchError = computed(() => {
  return (
    passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword !== passwordForm.value.confirmPassword
  );
});

const openEditDialog = () => {
  if (profile.value) {
    profileForm.value = {
      nombre: profile.value.nombre || "",
      apellido: profile.value.apellido || "",
      segundoApellido: profile.value.segundoApellido || "",
      ci: profile.value.ci || "",
      fechaNacimiento: profile.value.fechaNacimientoRaw
        ? new Date(profile.value.fechaNacimientoRaw)
        : null,
      lugarNacimiento: profile.value.lugarNacimiento || "",
      genero: profile.value.genero || "",
      especialidad: profile.value.especialidad || "",
      gradoAcademico: profile.value.gradoAcademico || "",
      correo: profile.value.correo || "",
      telefono: profile.value.telefono || "",
    };
  }
  submitted.value = false;
  editDialog.value = true;
};

const openPasswordDialog = () => {
  passwordForm.value = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
  passwordDialog.value = true;
};

const saveProfile = async () => {
  submitted.value = true;
  if (!canSave.value) return;
  try {
    const payload: Record<string, any> = {};
    const f = profileForm.value;
    const p = profile.value;
    if (f.nombre !== p.nombre) payload.nombre = f.nombre;
    if (f.apellido !== p.apellido) payload.apellido = f.apellido;
    if (f.segundoApellido !== (p.segundoApellido || ""))
      payload.segundoApellido = f.segundoApellido || null;
    if (f.ci !== p.ci) payload.ci = f.ci;
    if (f.fechaNacimiento?.toISOString() !== p.fechaNacimientoRaw)
      payload.fechaNacimiento = f.fechaNacimiento?.toISOString() || null;
    if (f.lugarNacimiento !== (p.lugarNacimiento || ""))
      payload.lugarNacimiento = f.lugarNacimiento || null;
    if (f.telefono !== p.telefono) payload.telefono = f.telefono;
    if (f.genero !== p.genero) payload.genero = f.genero;
    if (f.especialidad !== (p.especialidad || ""))
      payload.especialidad = f.especialidad || null;
    if (f.gradoAcademico !== (p.gradoAcademico || ""))
      payload.gradoAcademico = f.gradoAcademico || null;
    if (f.correo !== p.correo) payload.correo = f.correo;

    if (Object.keys(payload).length === 0) {
      editDialog.value = false;
      return;
    }
    const res = await perfilService.updateProfile(payload);
    if (res.success) authStore.setUser(res.data);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Perfil actualizado correctamente",
      life: 3000,
    });
    editDialog.value = false;
    submitted.value = false;
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error?.response?.data?.message || "No se pudo actualizar el perfil",
      life: 5000,
    });
  }
};

const handleChangePassword = async () => {
  submitted.value = true;
  if (!canChangePassword.value) return;
  try {
    await perfilService.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword,
      confirmPassword: passwordForm.value.confirmPassword,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Contraseña cambiada exitosamente",
      life: 3000,
    });
    passwordDialog.value = false;
    submitted.value = false;
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        error?.response?.data?.message || "No se pudo cambiar la contraseña",
      life: 5000,
    });
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    await authStore.fetchProfile();
    const res = await perfilService.getDevices();
    devices.value = res.data;
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error?.response?.data?.message || "Error al cargar perfil",
      life: 5000,
    });
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="p-4 lg:p-6 space-y-6 animate-in fade-in duration-700">
    <div v-if="loading" class="space-y-6">
      <div
        class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 overflow-hidden"
      >
        <div
          class="relative h-40 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 dark:from-primary-800 dark:via-primary-700 dark:to-primary-900"
        >
          <div class="absolute inset-0 opacity-10">
            <div
              class="absolute top-4 left-8 w-32 h-32 rounded-full bg-white blur-3xl"
            ></div>
            <div
              class="absolute bottom-4 right-12 w-40 h-40 rounded-full bg-white blur-3xl"
            ></div>
          </div>
        </div>
        <div class="px-8 pb-8">
          <div class="flex items-center gap-5 -mt-12 relative z-10 mb-8">
            <Skeleton
              shape="circle"
              size="5rem"
              class="!rounded-2xl border-4 border-white dark:border-[#161616]"
            />
            <div class="pt-8 space-y-2">
              <Skeleton width="180px" height="1.5rem" />
              <Skeleton width="120px" height="0.875rem" />
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div v-for="i in 4" :key="i">
              <Skeleton width="100%" height="3.5rem" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="profile">
      <div
        class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden"
      >
        <div
          class="relative h-48 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 dark:from-primary-800 dark:via-primary-700 dark:to-primary-900"
        >
          <div class="absolute inset-0 opacity-10">
            <div
              class="absolute top-4 left-8 w-32 h-32 rounded-full bg-white blur-3xl"
            ></div>
            <div
              class="absolute bottom-4 right-12 w-40 h-40 rounded-full bg-white blur-3xl"
            ></div>
          </div>
        </div>

        <div class="px-8 pb-8">
          <div class="flex flex-col sm:flex-row gap-6 -mt-16 relative z-10">
            <div class="shrink-0">
              <div
                class="w-32 h-32 rounded-2xl border-4 border-white dark:border-[#161616] shadow-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center"
              >
                <span class="text-4xl font-black text-white">{{
                  initials
                }}</span>
              </div>
            </div>
            <div class="flex-1 pt-16 sm:pt-0 sm:self-end">
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div class="flex items-center gap-3 flex-wrap mb-1.5">
                    <h1
                      class="text-2xl font-black text-gray-900 dark:text-white"
                    >
                      {{ profile.nombre }} {{ profile.apellido }}
                    </h1>
                    <Tag
                      :value="profile.estado ? 'ACTIVO' : 'INACTIVO'"
                      :severity="profile.estado ? 'success' : 'danger'"
                      class="!text-[10px] !font-black"
                    />
                    <Tag
                      value="DOCENTE"
                      severity="info"
                      class="!text-[10px] !font-black"
                    />
                  </div>
                  <p
                    class="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2"
                  >
                    <Mail class="w-4 h-4" />
                    {{ profile.correo }}
                  </p>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <Button
                    @click="openEditDialog"
                    class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !rounded-xl !px-5 !py-3 !min-w-[140px]"
                  >
                    <template #icon><User class="w-4 h-4" /></template>
                    Editar Perfil
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5"
            >
              <p
                class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Usuario
              </p>
              <p class="text-lg font-black text-gray-900 dark:text-white">
                {{ profile.nombreUsuario }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5"
            >
              <p
                class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Correo
              </p>
              <p
                class="text-lg font-black text-gray-900 dark:text-white truncate"
              >
                {{ profile.correo }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5"
            >
              <p
                class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Carnet de Identidad
              </p>
              <p class="text-lg font-black text-gray-900 dark:text-white">
                {{ profile.ci || "—" }}
              </p>
            </div>
            <div
              class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5"
            >
              <p
                class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
              >
                Estado
              </p>
              <Tag
                :value="profile.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="profile.estado ? 'success' : 'danger'"
                class="!text-[9px] !font-black !mt-1"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6">
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6"
        >
          <h3
            class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-5 flex items-center gap-2"
          >
            <BadgeCheck class="w-4 h-4 text-primary-500" />
            Información Personal
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <User class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Nombre Completo
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.nombre }} {{ profile.apellido
                  }}{{
                    profile.segundoApellido ? ` ${profile.segundoApellido}` : ""
                  }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <IdCard class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Carnet de Identidad
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.ci || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <Mail class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Correo Electrónico
                </p>
                <p
                  class="text-sm font-bold text-gray-900 dark:text-white break-all"
                >
                  {{ profile.correo }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <Calendar class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Fecha de Nacimiento
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.fechaNacimiento || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <MapPin class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Lugar de Nacimiento
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.lugarNacimiento || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <User class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Género
                </p>
                <p
                  class="text-sm font-bold text-gray-900 dark:text-white capitalize"
                >
                  {{
                    profile.genero
                      ? profile.genero.charAt(0) +
                        profile.genero.slice(1).toLowerCase()
                      : "—"
                  }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <Phone class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Teléfono
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.telefono || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <BookOpen class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Especialidad
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.especialidad || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <GraduationCap class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Grado Académico
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.gradoAcademico || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <Calendar class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Miembro Desde
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.creadoEn || "—" }}
                </p>
              </div>
            </div>
            <div
              class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
            >
              <div
                class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
              >
                <Shield class="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p
                  class="text-[10px] font-black uppercase text-gray-400 mb-0.5"
                >
                  Tipo de Cuenta
                </p>
                <p
                  class="text-sm font-bold text-gray-900 dark:text-white capitalize"
                >
                  {{ profile.tipo || "Docente" }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-700 dark:to-primary-900 rounded-3xl p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <div>
            <h3 class="text-lg font-black uppercase tracking-wider mb-1">
              Seguridad
            </h3>
            <p class="text-sm text-white/70">
              Mantén tu cuenta segura actualizando tu contraseña regularmente.
            </p>
          </div>
          <Button
            @click="openPasswordDialog"
            class="!bg-white !text-primary-700 !border-none !font-black !text-xs !rounded-xl !px-8 !py-4 shrink-0"
            label="Cambiar Contraseña"
          />
        </div>

        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6"
        >
          <h3
            class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-5 flex items-center gap-2"
          >
            <Monitor class="w-4 h-4 text-primary-500" />
            Dispositivos y Acceso
          </h3>
          <div
            v-if="devices.length === 0"
            class="text-center py-8 text-gray-400"
          >
            No hay información de dispositivos disponible.
          </div>
          <div v-else class="space-y-4">
            <div
              v-for="(device, index) in devices"
              :key="index"
              class="p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5 w-full"
            >
              <div class="flex items-center gap-3.5">
                <div
                  class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center shrink-0 shadow-sm"
                >
                  <component
                    :is="
                      [device.sistemaOperativo?.toLowerCase() || ''].some(
                        (s: string) =>
                          s.includes('android') || s.includes('ios'),
                      )
                        ? Smartphone
                        : Monitor
                    "
                    class="w-5 h-5 text-gray-400"
                  />
                </div>
                <div class="flex-1 min-w-0">
                  <p
                    class="text-sm font-bold text-gray-900 dark:text-white truncate"
                  >
                    {{ device.navegador }}
                    <span class="text-gray-400 font-normal">·</span>
                    {{ device.sistemaOperativo }}
                  </p>
                  <p class="text-[11px] text-gray-400">IP: {{ device.ip }}</p>
                </div>
                <div class="text-right shrink-0">
                  <p
                    class="text-[9px] font-black uppercase text-gray-400 tracking-wider"
                  >
                    Último acceso
                  </p>
                  <p class="text-xs font-bold text-gray-900 dark:text-white">
                    {{ device.ultimoAcceso }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="bg-gray-50/50 dark:bg-white/[0.02] rounded-2xl border border-gray-100 dark:border-white/5 px-6 py-4"
      >
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >ID del sistema</span
          >
          <span class="text-[10px] font-mono text-gray-400">{{
            profile.id
          }}</span>
        </div>
      </div>
    </template>

    <Dialog
      v-model:visible="editDialog"
      header="Editar Perfil"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[600px]"
    >
      <div class="flex flex-col gap-4 py-4 max-h-[60vh] overflow-y-auto pr-1">
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Nombre <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="profileForm.nombre"
            placeholder="Nombre"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && errors.nombre }"
          />
          <p
            v-if="submitted && errors.nombre"
            class="text-[10px] font-black uppercase ml-1 text-red-500"
          >
            {{ errors.nombre }}
          </p>
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Apellido <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="profileForm.apellido"
            placeholder="Apellido"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && errors.apellido }"
          />
          <p
            v-if="submitted && errors.apellido"
            class="text-[10px] font-black uppercase ml-1 text-red-500"
          >
            {{ errors.apellido }}
          </p>
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Segundo Apellido</label
          >
          <InputText
            v-model="profileForm.segundoApellido"
            placeholder="Segundo apellido (opcional)"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Carnet de Identidad <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="profileForm.ci"
            placeholder="1234567"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && errors.ci }"
          />
          <p
            v-if="submitted && errors.ci"
            class="text-[10px] font-black uppercase ml-1 text-red-500"
          >
            {{ errors.ci }}
          </p>
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Fecha de Nacimiento</label
          >
          <DatePicker
            v-model="profileForm.fechaNacimiento"
            dateFormat="dd/mm/yy"
            placeholder="Seleccionar fecha"
            class="w-full"
            :class="{
              '!border-red-500 !border': submitted && errors.fechaNacimiento,
            }"
            showIcon
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Lugar de Nacimiento</label
          >
          <InputText
            v-model="profileForm.lugarNacimiento"
            placeholder="Ciudad, Departamento"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Teléfono</label
          >
          <InputText
            v-model="profileForm.telefono"
            placeholder="77777777"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Género</label
          >
          <Select
            v-model="profileForm.genero"
            :options="generoOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar género"
            class="w-full"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Especialidad</label
          >
          <InputText
            v-model="profileForm.especialidad"
            placeholder="Especialidad"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Grado Académico</label
          >
          <InputText
            v-model="profileForm.gradoAcademico"
            placeholder="Licenciatura, Maestría, etc."
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Correo Electrónico <span class="text-red-500">*</span>
          </label>
          <InputText
            v-model="profileForm.correo"
            placeholder="docente@email.com"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && errors.correo }"
          />
          <p
            v-if="submitted && errors.correo"
            class="text-[10px] font-black uppercase ml-1 text-red-500"
          >
            {{ errors.correo }}
          </p>
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="editDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            label="Guardar Cambios"
            @click="saveProfile"
            :disabled="submitted && !canSave"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="passwordDialog"
      header="Cambiar Contraseña"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[450px]"
    >
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Contraseña Actual</label
          >
          <div class="relative">
            <InputText
              v-model="passwordForm.currentPassword"
              :type="showCurrentPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            />
            <button
              @click="showCurrentPassword = !showCurrentPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Eye v-if="!showCurrentPassword" class="w-5 h-5" /><EyeOff
                v-else
                class="w-5 h-5"
              />
            </button>
          </div>
        </div>
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
              >Nueva Contraseña</label
            >
            <div class="relative">
              <InputText
                v-model="passwordForm.newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                placeholder="Mínimo 8 caracteres"
                class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
              />
              <button
                @click="showNewPassword = !showNewPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Eye v-if="!showNewPassword" class="w-5 h-5" /><EyeOff
                  v-else
                  class="w-5 h-5"
                />
              </button>
            </div>
            <PasswordStrength
              v-if="passwordForm.newPassword.length > 0"
              :rules="passwordNewRules.rules.value"
            />
          </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Confirmar Nueva Contraseña</label
          >
          <div class="relative">
            <InputText
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
              :class="{ '!border-red-500 !border': passwordMatchError }"
            />
            <button
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Eye v-if="!showConfirmPassword" class="w-5 h-5" /><EyeOff
                v-else
                class="w-5 h-5"
              />
            </button>
          </div>
          <p v-if="passwordMatchError" class="text-xs text-red-500">
            Las contraseñas no coinciden
          </p>
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="passwordDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase"
          />
          <Button
            label="Cambiar Contraseña"
            @click="handleChangePassword"
            :disabled="!canChangePassword"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>
