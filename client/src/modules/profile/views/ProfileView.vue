<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useProfileModule } from "../composables/useProfile";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import {
  User,
  Mail,
  Shield,
  Key,
  Monitor,
  Smartphone,
  Clock,
  Edit,
  Lock,
  Eye,
  EyeOff,
} from "lucide-vue-next";

const {
  profile,
  devices,
  loading,
  avatarUrl,
  userPermissions,
  fetchProfile,
  fetchDevices,
  updateProfile,
  changePassword,
} = useProfileModule();

const profileForm = ref({ nombreUsuario: "", correo: "" });
const passwordForm = ref({ currentPassword: "", newPassword: "", confirmPassword: "" });
const editDialog = ref(false);
const passwordDialog = ref(false);
const submitted = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const showCurrentPassword = ref(false);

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
    passwordForm.value = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };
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
    if (!profile.value) {
      fetchProfile();
    }
    fetchDevices();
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
          Mi Perfil
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Gestiona tu información y seguridad.
        </p>
      </div>
    </header>

    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-1">
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-[#222] p-6"
        >
          <div class="flex flex-col items-center">
            <Skeleton shape="circle" size="8rem" class="mb-4" />
            <Skeleton width="150px" height="1.5rem" class="mb-2" />
            <Skeleton width="100px" height="1rem" />
          </div>
        </div>
      </div>
      <div class="lg:col-span-2 space-y-6">
        <Skeleton height="200px" border-radius="1.5rem" />
        <Skeleton height="150px" border-radius="1.5rem" />
      </div>
    </div>

    <div v-else-if="profile" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Avatar Card -->
      <div class="lg:col-span-1">
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-[#222] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
        >
          <div class="flex flex-col items-center">
            <div class="relative">
              <img
                :src="avatarUrl"
                :alt="profile.nombreUsuario"
                class="w-32 h-32 rounded-full object-cover border-4 border-gray-50 dark:border-[#222] shadow-lg"
              />
              <div
                class="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-white dark:border-[#161616]"
                v-tooltip.top="'En línea'"
              />
            </div>
            <h2 class="mt-4 text-xl font-black text-gray-900 dark:text-white">
              {{ profile.nombreUsuario }}
            </h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              {{ profile.correo }}
            </p>
            <Tag
              :value="profile.rol?.nombre"
              severity="info"
              class="mt-3 !text-xs !font-black"
            />
          </div>

          <div
            class="mt-6 pt-6 border-t border-gray-100 dark:border-[#222] space-y-3"
          >
            <Button
              @click="openEditDialog"
              label="Editar Perfil"
              variant="outlined"
              class="w-full !font-black !rounded-xl"
            >
              <template #icon><Edit class="w-4 h-4 mr-2" /></template>
            </Button>
            <Button
              @click="openPasswordDialog"
              label="Cambiar Contraseña"
              variant="outlined"
              severity="secondary"
              class="w-full !font-black !rounded-xl"
            >
              <template #icon><Lock class="w-4 h-4 mr-2" /></template>
            </Button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Personal Info -->
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-[#222] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
        >
          <h3
            class="text-lg font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2"
          >
            <User class="w-5 h-5 text-gray-400" />
            Información Personal
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <div
                class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center"
              >
                <User class="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p
                  class="text-xs font-black text-gray-400 uppercase tracking-wider"
                >
                  Nombre de Usuario
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.nombreUsuario }}
                </p>
              </div>
            </div>
            <div
              class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <div
                class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center"
              >
                <Mail class="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p
                  class="text-xs font-black text-gray-400 uppercase tracking-wider"
                >
                  Correo Electrónico
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.correo }}
                </p>
              </div>
            </div>
            <div
              class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <div
                class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center"
              >
                <Shield class="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p
                  class="text-xs font-black text-gray-400 uppercase tracking-wider"
                >
                  Rol
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ profile.rol?.nombre }}
                </p>
              </div>
            </div>
            <div
              class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <div
                class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center"
              >
                <Clock class="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p
                  class="text-xs font-black text-gray-400 uppercase tracking-wider"
                >
                  Miembro Desde
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ new Date(profile.creadoEn).toLocaleDateString() }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Device Info -->
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-[#222] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
        >
          <h3
            class="text-lg font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2"
          >
            <Monitor class="w-5 h-5 text-gray-400" />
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
              class="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <div class="flex items-center gap-4">
                <div
                  class="w-10 h-10 rounded-xl bg-white dark:bg-[#222] flex items-center justify-center"
                >
                  <component
                    :is="
                      device.sistemaOperativo
                        .toLowerCase()
                        .includes('android') ||
                      device.sistemaOperativo.toLowerCase().includes('ios')
                        ? Smartphone
                        : Monitor
                    "
                    class="w-5 h-5 text-gray-400"
                  />
                </div>
                <div>
                  <p class="text-sm font-bold text-gray-900 dark:text-white">
                    {{ device.navegador }} en {{ device.sistemaOperativo }}
                  </p>
                  <p class="text-xs text-gray-400">IP: {{ device.ip }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-xs text-gray-400">Último acceso</p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ new Date(device.ultimoAcceso).toLocaleString() }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Permissions -->
        <div
          class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-[#222] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
        >
          <h3
            class="text-lg font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2"
          >
            <Key class="w-5 h-5 text-gray-400" />
            Permisos Asignados
          </h3>
          <div
            v-if="userPermissions.length === 0"
            class="text-center py-8 text-gray-400"
          >
            No tienes permisos específicos asignados.
          </div>
          <div v-else class="space-y-4">
            <div
              v-for="(perms, modulo) in groupedPermissions"
              :key="modulo"
              class="p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl"
            >
              <h4
                class="text-xs font-black text-gray-400 uppercase tracking-wider mb-3"
              >
                {{ modulo }}
              </h4>
              <div class="flex flex-wrap gap-2">
                <Tag
                  v-for="perm in perms"
                  :key="perm.id"
                  :value="perm.nombre"
                  severity="success"
                  class="!text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Profile Dialog -->
    <Dialog
      v-model:visible="editDialog"
      header="Editar Perfil"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[450px]"
    >
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Nombre de Usuario
          </label>
          <InputText
            v-model="profileForm.nombreUsuario"
            placeholder="Tu nombre de usuario"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
            :class="{
              '!border-red-500': submitted && !profileForm.nombreUsuario,
            }"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Correo Electrónico
          </label>
          <InputText
            v-model="profileForm.correo"
            placeholder="tu@email.com"
            class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
            :class="{
              '!border-red-500':
                submitted &&
                (!profileForm.correo || !profileForm.correo.includes('@')),
            }"
          />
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
            label="Guardar"
            @click="saveProfile"
            :disabled="!canSaveProfile"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>

    <!-- Change Password Dialog -->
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
          >
            Contraseña Actual
          </label>
          <div class="relative">
            <InputText
              v-model="passwordForm.currentPassword"
              :type="showCurrentPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
            />
            <button
              @click="showCurrentPassword = !showCurrentPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Eye v-if="!showCurrentPassword" class="w-5 h-5" />
              <EyeOff v-else class="w-5 h-5" />
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Nueva Contraseña
          </label>
          <div class="relative">
            <InputText
              v-model="passwordForm.newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              placeholder="Mínimo 6 caracteres"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
            />
            <button
              @click="showNewPassword = !showNewPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Eye v-if="!showNewPassword" class="w-5 h-5" />
              <EyeOff v-else class="w-5 h-5" />
            </button>
          </div>
          <p
            v-if="
              passwordForm.newPassword && passwordForm.newPassword.length < 6
            "
            class="text-xs text-red-500"
          >
            La contraseña debe tener al menos 6 caracteres
          </p>
        </div>
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
          >
            Confirmar Nueva Contraseña
          </label>
          <div class="relative">
            <InputText
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full !py-3 !rounded-xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none dark:!text-white"
              :class="{ '!border-red-500': passwordMatchError }"
            />
            <button
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <Eye v-if="!showConfirmPassword" class="w-5 h-5" />
              <EyeOff v-else class="w-5 h-5" />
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
            label="Cambiar"
            @click="handleChangePassword"
            :disabled="!canChangePassword"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.animate-in {
  animation: fadeIn 0.7s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
