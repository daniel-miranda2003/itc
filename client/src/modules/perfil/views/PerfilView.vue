<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { usePerfilModule } from "../composables/usePerfil";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { env } from "@/core/config/env";
import {
  User,
  Mail,
  Shield,
  Key,
  Monitor,
  Smartphone,
  Clock,
  Edit,
  Camera,
  Lock,
  Eye,
  EyeOff,
  BadgeCheck,
} from "lucide-vue-next";

const {
  profile,
  devices,
  loading,
  userPermissions,
  fetchProfile,
  fetchDevices,
  updateProfile,
  updateProfileImage,
  changePassword,
} = usePerfilModule();

const profileForm = ref({ nombreUsuario: "", correo: "" });
const passwordForm = ref({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const editDialog = ref(false);
const passwordDialog = ref(false);
const imageUploading = ref(false);
const submitted = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const triggerFileInput = () => {
  fileInput.value?.click();
};
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const showCurrentPassword = ref(false);

const handleProfileImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    return;
  }
  imageUploading.value = true;
  const ok = await updateProfileImage(file);
  imageUploading.value = false;
  target.value = "";
};

const apiBase = computed(() => env.apiBaseUrl.replace(/\/api\/?$/, ""));

const imageUrl = computed(() => {
  if (!profile.value?.imagen) return null;
  return `${apiBase.value}/${profile.value.imagen.replace(/\\/g, "/")}`;
});

const initials = computed(() => {
  if (!profile.value?.nombreUsuario) return "?";
  return profile.value.nombreUsuario
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
});

const canSaveProfile = computed(() => {
  return (
    profileForm.value.nombreUsuario.trim() &&
    profileForm.value.correo.trim() &&
    profileForm.value.correo.includes("@")
  );
});

const canChangePassword = computed(() => {
  return (
    passwordForm.value.currentPassword &&
    passwordForm.value.newPassword &&
    passwordForm.value.newPassword.length >= 6 &&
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
      nombreUsuario: profile.value.nombreUsuario,
      correo: profile.value.correo,
    };
  }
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
  if (!canSaveProfile.value) return;
  const success = await updateProfile(profileForm.value);
  if (success) {
    editDialog.value = false;
    submitted.value = false;
  }
};

const handleChangePassword = async () => {
  submitted.value = true;
  if (!canChangePassword.value) return;
  const success = await changePassword(passwordForm.value);
  if (success) {
    passwordDialog.value = false;
    submitted.value = false;
    passwordForm.value = { currentPassword: "", newPassword: "", confirmPassword: "" };
  }
};

const groupedPermissions = computed(() => {
  const groups: Record<string, any[]> = {};
  const perms = userPermissions.value || [];
  perms.forEach((perm: any) => {
    const modulo = perm.modulo || "General";
    if (!groups[modulo]) groups[modulo] = [];
    groups[modulo].push(perm);
  });
  return groups;
});

onMounted(() => {
  if (!profile.value) fetchProfile();
  fetchDevices();
});
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-700">
    <div v-if="loading" class="space-y-6">
      <div class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 overflow-hidden">
        <div class="relative h-40 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 dark:from-primary-800 dark:via-primary-700 dark:to-primary-900">
          <div class="absolute inset-0 opacity-10">
            <div class="absolute top-4 left-8 w-32 h-32 rounded-full bg-white blur-3xl"></div>
            <div class="absolute bottom-4 right-12 w-40 h-40 rounded-full bg-white blur-3xl"></div>
          </div>
        </div>
        <div class="px-8 pb-8">
          <div class="flex items-center gap-5 -mt-12 relative z-10 mb-8">
            <Skeleton shape="circle" size="5rem" class="!rounded-2xl border-4 border-white dark:border-[#161616]" />
            <div class="pt-8 space-y-2">
              <Skeleton width="180px" height="1.5rem" />
              <Skeleton width="120px" height="0.875rem" />
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div v-for="i in 4" :key="i"><Skeleton width="100%" height="3.5rem" /></div>
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="profile">
      <div class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden">
        <div class="relative h-48 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 dark:from-primary-800 dark:via-primary-700 dark:to-primary-900">
          <div class="absolute inset-0 opacity-10">
            <div class="absolute top-4 left-8 w-32 h-32 rounded-full bg-white blur-3xl"></div>
            <div class="absolute bottom-4 right-12 w-40 h-40 rounded-full bg-white blur-3xl"></div>
          </div>
        </div>

        <div class="px-8 pb-8">
          <div class="flex flex-col sm:flex-row gap-6 -mt-16 relative z-10">
            <div class="shrink-0">
              <div class="relative">
                <div
                  v-if="imageUrl"
                  class="w-32 h-32 rounded-2xl border-4 border-white dark:border-[#161616] shadow-xl overflow-hidden bg-white"
                >
                  <img :src="imageUrl" :alt="profile.nombreUsuario" class="w-full h-full object-cover" />
                </div>
                <div
                  v-else
                  class="w-32 h-32 rounded-2xl border-4 border-white dark:border-[#161616] shadow-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center"
                >
                  <span class="text-4xl font-black text-white">{{ initials }}</span>
                </div>
                <div class="absolute -bottom-1 -right-1 z-10">
                  <label class="w-9 h-9 rounded-full bg-gray-900 dark:bg-white border-2 border-white dark:border-[#161616] shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                    <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleProfileImageUpload" />
                    <Camera class="w-4 h-4 text-white dark:text-gray-900" />
                  </label>
                </div>
              </div>
            </div>
            <div class="flex-1 pt-16 sm:pt-0 sm:self-end">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div class="flex items-center gap-3 flex-wrap mb-1.5">
                    <h1 class="text-2xl font-black text-gray-900 dark:text-white">{{ profile.nombreUsuario }}</h1>
                    <Tag
                      :value="profile.estado ? 'ACTIVO' : 'INACTIVO'"
                      :severity="profile.estado ? 'success' : 'secondary'"
                      class="!text-[10px] !font-black"
                    />
                  </div>
                  <p class="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                    <Mail class="w-4 h-4" />
                    {{ profile.correo }}
                  </p>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <Button
                    @click="openEditDialog"
                    class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !rounded-xl !px-5 !py-3 whitespace-nowrap !min-w-[150px]"
                  >
                    <template #icon><Edit class="w-4 h-4" /></template>
                    Editar Perfil
                  </Button>
                  <Button
                    @click="openPasswordDialog"
                    variant="outlined"
                    class="!border-gray-300 dark:!border-gray-600 !text-gray-700 dark:!text-gray-300 !font-black !text-xs !rounded-xl !px-5 !py-3 whitespace-nowrap !min-w-[150px]"
                  >
                    <template #icon><Lock class="w-4 h-4" /></template>
                    Contraseña
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5">
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Rol</p>
              <p class="text-lg font-black text-gray-900 dark:text-white">{{ profile.rol?.nombre }}</p>
            </div>
            <div class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5">
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Usuario</p>
              <p class="text-lg font-black text-gray-900 dark:text-white">{{ profile.nombreUsuario }}</p>
            </div>
            <div class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5">
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Correo</p>
              <p class="text-lg font-black text-gray-900 dark:text-white truncate">{{ profile.correo }}</p>
            </div>
            <div class="bg-gray-50 dark:bg-white/[0.03] rounded-2xl p-5 border border-gray-100 dark:border-white/5">
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Miembro</p>
              <p class="text-lg font-black text-gray-900 dark:text-white">{{ profile.creadoEn }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6">
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-5 flex items-center gap-2">
              <BadgeCheck class="w-4 h-4 text-primary-500" />
              Información Personal
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5">
                <div class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <User class="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">Nombre de Usuario</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white">{{ profile.nombreUsuario }}</p>
                </div>
              </div>
              <div class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5">
                <div class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <Mail class="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">Correo Electrónico</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white break-all">{{ profile.correo }}</p>
                </div>
              </div>
              <div class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5">
                <div class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <Shield class="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">Rol</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white">{{ profile.rol?.nombre || "—" }}</p>
                </div>
              </div>
              <div class="flex items-start gap-3.5 p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5">
                <div class="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <Clock class="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">Miembro Desde</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white">{{ profile.creadoEn }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6">
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-5 flex items-center gap-2">
              <Key class="w-4 h-4 text-primary-500" />
              Permisos Asignados
            </h3>
            <div v-if="userPermissions.length === 0" class="text-center py-8 text-gray-400">
              No tienes permisos específicos asignados.
            </div>
            <div v-else class="space-y-4">
              <div
                v-for="(perms, modulo) in groupedPermissions"
                :key="modulo"
                class="p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5"
              >
                <h4 class="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-3">{{ modulo }}</h4>
                <div class="flex flex-wrap gap-2">
                  <Tag v-for="perm in perms" :key="perm.id" :value="perm.nombre" severity="success" class="!text-[10px] !font-black" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] p-6">
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-5 flex items-center gap-2">
              <Monitor class="w-4 h-4 text-primary-500" />
              Dispositivos y Acceso
            </h3>
            <div v-if="devices.length === 0" class="text-center py-8 text-gray-400">
              No hay información de dispositivos disponible.
            </div>
            <div v-else class="space-y-4">
              <div v-for="(device, index) in devices" :key="index" class="p-4 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5">
                <div class="flex items-center gap-3.5">
                  <div class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center shrink-0 shadow-sm">
                    <component
                      :is="
                        [device.sistemaOperativo?.toLowerCase() || ''].some((s: string) => s.includes('android') || s.includes('ios'))
                          ? Smartphone
                          : Monitor
                      "
                      class="w-5 h-5 text-gray-400"
                    />
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ device.navegador }} · {{ device.sistemaOperativo }}</p>
                    <p class="text-[11px] text-gray-400">IP: {{ device.ip }}</p>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="text-[9px] font-black uppercase text-gray-400 tracking-wider">Último acceso</p>
                    <p class="text-xs font-bold text-gray-900 dark:text-white">{{ device.ultimoAcceso }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-700 dark:to-primary-900 rounded-3xl p-6 text-white">
            <h3 class="text-sm font-black uppercase tracking-wider mb-1">Seguridad</h3>
            <p class="text-xs text-white/70 mb-4">Mantén tu cuenta segura actualizando tu contraseña regularmente.</p>
            <Button
              @click="openPasswordDialog"
              class="!bg-white !text-primary-700 !border-none !font-black !text-xs !rounded-xl w-full"
              label="Cambiar Contraseña"
            />
          </div>
        </div>
      </div>
    </template>

    <Dialog v-model:visible="editDialog" header="Editar Perfil" :modal="true" :draggable="false" class="!w-[90vw] !max-w-[450px]">
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Nombre de Usuario</label>
          <InputText
            v-model="profileForm.nombreUsuario"
            placeholder="Tu nombre de usuario"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && !profileForm.nombreUsuario }"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Correo Electrónico</label>
          <InputText
            v-model="profileForm.correo"
            placeholder="tu@email.com"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            :class="{ '!border-red-500 !border': submitted && (!profileForm.correo || !profileForm.correo.includes('@')) }"
          />
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button label="Cancelar" variant="text" @click="editDialog = false" class="!text-gray-400 !font-black !text-xs !uppercase" />
          <Button label="Guardar" @click="saveProfile" :disabled="!canSaveProfile" class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl" />
        </div>
      </template>
    </Dialog>

    <Dialog v-model:visible="passwordDialog" header="Cambiar Contraseña" :modal="true" :draggable="false" class="!w-[90vw] !max-w-[450px]">
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Contraseña Actual</label>
          <div class="relative">
            <InputText
              v-model="passwordForm.currentPassword"
              :type="showCurrentPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            />
            <button @click="showCurrentPassword = !showCurrentPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <Eye v-if="!showCurrentPassword" class="w-5 h-5" /><EyeOff v-else class="w-5 h-5" />
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Nueva Contraseña</label>
          <div class="relative">
            <InputText
              v-model="passwordForm.newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              placeholder="Mínimo 6 caracteres"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
            />
            <button @click="showNewPassword = !showNewPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <Eye v-if="!showNewPassword" class="w-5 h-5" /><EyeOff v-else class="w-5 h-5" />
            </button>
          </div>
          <p v-if="passwordForm.newPassword && passwordForm.newPassword.length < 6" class="text-xs text-red-500">La contraseña debe tener al menos 6 caracteres</p>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Confirmar Nueva Contraseña</label>
          <div class="relative">
            <InputText
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none"
              :class="{ '!border-red-500 !border': passwordMatchError }"
            />
            <button @click="showConfirmPassword = !showConfirmPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <Eye v-if="!showConfirmPassword" class="w-5 h-5" /><EyeOff v-else class="w-5 h-5" />
            </button>
          </div>
          <p v-if="passwordMatchError" class="text-xs text-red-500">Las contraseñas no coinciden</p>
        </div>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button label="Cancelar" variant="text" @click="passwordDialog = false" class="!text-gray-400 !font-black !text-xs !uppercase" />
          <Button label="Cambiar" @click="handleChangePassword" :disabled="!canChangePassword" class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl" />
        </div>
      </template>
    </Dialog>
  </div>
</template>
