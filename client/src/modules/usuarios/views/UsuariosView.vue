<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { Usuario, UsuarioForm } from "@/modules/usuarios/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import Select from "primevue/select";
import { useToast } from "primevue/usetoast";
import { useUsers } from "@/modules/usuarios/composables/useUsers";
import RadioButton from "primevue/radiobutton";
import ToggleSwitch from "primevue/toggleswitch";
import { userService } from "@/modules/usuarios/services/userService";
import { useProfile } from "@/modules/auth/composables/useProfile";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  User as UserIcon,
  Shield,
  Mail,
  Calendar,
  Clock,
  UserCheck,
} from "lucide-vue-next";
import type { ServerErrors } from "@/modules/usuarios/types";

const toast = useToast();
const { user: currentUser } = useProfile();
const {
  users,
  totalRecords,
  loading,
  roles,
  lazyParams,
  isTableView,
  fetchUsers,
  fetchRoles,
  onPage,
  onFilter,
  onSort,
} = useUsers();

const selectedUsers = ref<Usuario[]>([]);
const userDialog = ref(false);
const editMode = ref(false);
const submitted = ref(false);
const userForm = ref<UsuarioForm>({
  id: "",
  correo: "",
  nombreUsuario: "",
  rolId: "",
  estado: true,
});
const serverErrors = ref<ServerErrors>({});

onMounted(async () => {
  await fetchUsers();
  await fetchRoles();
});

const openNew = () => {
  userForm.value = {
    id: "",
    correo: "",
    nombreUsuario: "",
    rolId: "",
    estado: true,
  };
  editMode.value = false;
  submitted.value = false;
  serverErrors.value = {};
  userDialog.value = true;
};

const editUser = (user: Usuario) => {
  userForm.value = {
    id: user.id,
    correo: user.correo,
    nombreUsuario: user.nombreUsuario || "",
    rolId: user.rol?.id || "",
    estado: user.estado,
  };
  editMode.value = true;
  serverErrors.value = {};
  userDialog.value = true;
};

const saveUser = async () => {
  submitted.value = true;
  serverErrors.value = {};

  if (
    !userForm.value.correo ||
    !userForm.value.rolId ||
    !userForm.value.nombreUsuario
  ) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "Complete todos los campos obligatorios",
      life: 3000,
    });
    return;
  }

  try {
    if (editMode.value) {
      await userService.update(userForm.value.id, {
        correo: userForm.value.correo,
        nombreUsuario: userForm.value.nombreUsuario,
        rolId: userForm.value.rolId,
        estado: userForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Usuario actualizado",
        life: 3000,
      });
    } else {
      const response = await userService.create({
        correo: userForm.value.correo,
        nombreUsuario: userForm.value.nombreUsuario,
        rolId: userForm.value.rolId,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: `Usuario creado. Contraseña: ${response.data.password}`,
        life: 15000,
      });
    }
    userDialog.value = false;
    fetchUsers();
  } catch (error: unknown) {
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
      detail: err.response?.data?.message || "Error al guardar",
      life: 3000,
    });
  }
};

const confirmBulkDisable = async () => {
  if (!selectedUsers.value.length) return;
  try {
    const ids = selectedUsers.value.map((u) => u.id);
    await userService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Usuarios deshabilitados",
      life: 3000,
    });
    selectedUsers.value = [];
    fetchUsers();
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.message || "Error al deshabilitar",
      life: 3000,
    });
  }
};

const statusDialog = ref(false);
const userToToggle = ref<Usuario | null>(null);

const confirmToggleStatus = (user: Usuario) => {
  if (!canEdit(user)) {
    toast.add({
      severity: "warn",
      summary: "Acceso denegado",
      detail: "No tienes permisos para modificar este usuario",
      life: 3000,
    });
    return;
  }
  userToToggle.value = user;
  statusDialog.value = true;
};

const executeToggleStatus = async () => {
  if (!userToToggle.value) return;
  try {
    const newState = !userToToggle.value.estado;
    await userService.update(userToToggle.value.id, {
      correo: userToToggle.value.correo,
      nombreUsuario: userToToggle.value.nombreUsuario || "",
      rolId: userToToggle.value.rol?.id || "",
      estado: newState,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: `Usuario ${newState ? "activado" : "desactivado"} correctamente`,
      life: 3000,
    });
    statusDialog.value = false;
    userToToggle.value = null;
    fetchUsers();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al cambiar estado",
      life: 3000,
    });
  }
};

const canEdit = (user: Usuario) => {
  if (currentUser.value?.rol === "ADMINISTRADOR") return true;
  return user.rol?.nombre !== "ADMINISTRADOR";
};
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
          Gestión de Usuarios
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Administración centralizada de cuentas y accesos.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <div
          class="flex bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333] rounded-xl overflow-hidden shadow-sm"
        >
          <Button
            @click="isTableView = true"
            variant="text"
            :class="[
              '!p-2.5 !rounded-none transition-all',
              isTableView
                ? '!bg-gray-100 dark:!bg-[#262626] !text-gray-900 dark:!text-white'
                : '!text-gray-400',
            ]"
          >
            <template #icon><List class="w-5 h-5" /></template>
          </Button>
          <Button
            @click="isTableView = false"
            variant="text"
            :class="[
              '!p-2.5 !rounded-none transition-all',
              !isTableView
                ? '!bg-gray-100 dark:!bg-[#262626] !text-gray-900 dark:!text-white'
                : '!text-gray-400',
            ]"
          >
            <template #icon><LayoutGrid class="w-5 h-5" /></template>
          </Button>
        </div>
        <Button
          @click="openNew"
          label="Nuevo Usuario"
          class="!bg-[var(--p-primary-900)] dark:!bg-white !text-white dark:!text-[var(--p-primary-900)] !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0 whitespace-nowrap"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
      </div>
    </header>

    <div
      v-if="selectedUsers.length > 0"
      class="p-4 bg-gray-900 dark:bg-white rounded-2xl flex items-center justify-between shadow-2xl animate-in slide-in-from-top duration-500"
    >
      <div class="flex items-center gap-4 text-white dark:text-gray-900">
        <div
          class="w-10 h-10 rounded-xl bg-white/10 dark:bg-gray-900/10 flex items-center justify-center font-black"
        >
          {{ selectedUsers.length }}
        </div>
        <span class="font-black uppercase text-xs tracking-widest"
          >Usuarios Seleccionados</span
        >
      </div>
      <Button
        @click="confirmBulkDisable"
        label="Deshabilitar"
        severity="danger"
        class="!font-black !rounded-xl !px-6"
      />
    </div>

    <div
      class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden transition-all duration-500"
    >
      <div
        class="p-6 border-b border-gray-50 dark:border-white/5 bg-gradient-to-r from-gray-50/50 to-white dark:from-[#1a1a1a] dark:to-[#161616]"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="max-w-md relative group flex-1">
            <Search
              class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              v-model="lazyParams.filters.global.value"
              @input="onFilter"
              placeholder="Buscar por correo electrónico..."
              class="w-full !pl-11 !py-3 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm focus:!ring-2 focus:!ring-gray-900/5 transition-all dark:!text-white"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-sm font-bold text-gray-500 dark:text-gray-400"
              >Mostrar:</span
            >
            <Select
              v-model="lazyParams.rows"
              :options="[5, 10, 20, 50]"
              @change="onFilter"
              class="!w-24 !bg-white dark:!bg-[#222] !border-gray-200 dark:!border-[#333] !rounded-xl !text-sm"
            />
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <div v-if="isTableView" class="space-y-4">
          <DataTable :value="Array(8).fill({})" class="p-datatable-sm">
            <Column header="#" style="width: 4rem">
              <template #body><Skeleton width="1.5rem" /></template>
            </Column>
            <Column header="DATOS DE USUARIO">
              <template #body>
                <div class="flex items-center gap-4 py-2">
                  <Skeleton
                    shape="circle"
                    size="2.5rem"
                    class="!bg-gray-100 dark:!bg-[#222]"
                  />
                  <div class="flex-1 space-y-2">
                    <Skeleton width="120px" height="0.85rem" />
                    <Skeleton width="180px" height="0.6rem" />
                  </div>
                </div>
              </template>
            </Column>
            <Column header="ROL">
              <template #body
                ><Skeleton width="80px" height="1.5rem" border-radius="8px"
              /></template>
            </Column>
            <Column header="ESTADO">
              <template #body>
                <div class="flex items-center gap-2">
                  <Skeleton shape="circle" size="0.5rem" />
                  <Skeleton width="40px" />
                </div>
              </template>
            </Column>
            <Column header="REGISTRO" class="hidden lg:table-cell">
              <template #body><Skeleton width="80px" /></template>
            </Column>
            <Column header="ÚLT. ACTIVIDAD" class="hidden xl:table-cell">
              <template #body><Skeleton width="80px" /></template>
            </Column>
            <Column header="" style="width: 4rem">
              <template #body
                ><Skeleton shape="circle" size="2.25rem"
              /></template>
            </Column>
          </DataTable>
        </div>
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <div
            v-for="i in 6"
            :key="i"
            class="p-8 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-3xl space-y-6"
          >
            <div class="flex justify-between items-start">
              <Skeleton size="3.5rem" border-radius="1rem" />
              <Skeleton width="60px" height="1rem" border-radius="1rem" />
            </div>
            <div class="space-y-3">
              <Skeleton width="90%" height="1.5rem" />
              <Skeleton width="60%" height="1rem" />
              <Skeleton width="40%" height="0.75rem" />
            </div>
            <div
              class="pt-6 border-t border-gray-50 dark:border-white/5 grid grid-cols-2 gap-4"
            >
              <Skeleton width="100%" height="2.5rem" border-radius="1rem" />
              <Skeleton width="100%" height="2.5rem" border-radius="1rem" />
            </div>
          </div>
        </div>
      </div>

      <div v-else>
        <div v-if="isTableView" class="animate-in fade-in duration-500">
          <DataTable
            v-model:selection="selectedUsers"
            :value="users"
            lazy
            :paginator="true"
            :rows="lazyParams.rows"
            :totalRecords="totalRecords"
            :sortField="lazyParams.sortField"
            :sortOrder="lazyParams.sortOrder"
            @page="onPage"
            @sort="onSort($event as any)"
            class="custom-table"
            dataKey="id"
            responsiveLayout="scroll"
          >
            <Column
              selectionMode="multiple"
              headerStyle="width: 4rem; padding-left: 1.5rem"
            ></Column>
            <Column header="#" headerStyle="width: 4rem">
              <template #body="slotProps">
                <span class="text-xs text-gray-400 font-bold tracking-tighter">
                  {{
                    (
                      slotProps.index +
                      1 +
                      (lazyParams.page - 1) * lazyParams.rows
                    )
                      .toString()
                      .padStart(2, "0")
                  }}
                </span>
              </template>
            </Column>
            <Column field="correo" header="DATOS DE USUARIO" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-4 py-2">
                  <div
                    class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center font-black text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#333]"
                  >
                    {{
                      (
                        slotProps.data.nombreUsuario ||
                        slotProps.data.correo ||
                        "U"
                      )
                        .charAt(0)
                        .toUpperCase()
                    }}
                  </div>
                  <div class="flex flex-col">
                    <span
                      class="font-black text-sm text-gray-900 dark:text-white leading-none mb-1"
                      >{{ slotProps.data.nombreUsuario || "Sin Nombre" }}</span
                    >
                    <span class="text-xs text-gray-400 font-medium">{{
                      slotProps.data.correo
                    }}</span>
                  </div>
                </div>
              </template>
            </Column>
            <Column field="rol.nombre" header="ROL" sortable>
              <template #body="slotProps">
                <Tag
                  :value="slotProps.data.rol?.nombre || 'SIN ROL'"
                  :severity="
                    slotProps.data.rol?.nombre === 'ADMINISTRADOR'
                      ? 'warn'
                      : 'info'
                  "
                  class="!text-[10px] !font-black !px-3 !py-1 !rounded-lg uppercase tracking-wider"
                />
              </template>
            </Column>
            <Column field="estado" header="ESTADO" sortable>
              <template #body="slotProps">
                <div class="flex items-center gap-3">
                  <div
                    v-if="canEdit(slotProps.data)"
                    @click.stop="confirmToggleStatus(slotProps.data)"
                    class="cursor-pointer"
                    v-tooltip.top="
                      slotProps.data.estado ? 'Desactivar' : 'Activar'
                    "
                  >
                    <ToggleSwitch
                      :modelValue="slotProps.data.estado"
                      :readonly="true"
                      class="scale-75 pointer-events-none"
                    />
                  </div>
                  <div
                    v-else
                    :class="[
                      'w-2 h-2 rounded-full',
                      slotProps.data.estado
                        ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]'
                        : 'bg-gray-300 dark:bg-gray-600',
                    ]"
                  ></div>
                  <span
                    :class="[
                      'text-xs font-black uppercase tracking-tighter',
                      slotProps.data.estado
                        ? 'text-green-600'
                        : 'text-gray-400',
                    ]"
                  >
                    {{ slotProps.data.estado ? "Activo" : "Inactivo" }}
                  </span>
                </div>
              </template>
            </Column>
            <Column
              field="creadoEn"
              header="REGISTRO"
              sortable
              class="hidden lg:table-cell"
            >
              <template #body="slotProps">
                <div
                  class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
                >
                  <Calendar class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    new Date(slotProps.data.creadoEn).toLocaleDateString()
                  }}</span>
                </div>
              </template>
            </Column>
            <Column
              field="actualizadoEn"
              header="ÚLT. ACTIVIDAD"
              sortable
              class="hidden xl:table-cell"
            >
              <template #body="slotProps">
                <div
                  class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
                >
                  <Clock class="w-3.5 h-3.5" />
                  <span class="text-[11px] font-bold">{{
                    new Date(slotProps.data.actualizadoEn).toLocaleDateString()
                  }}</span>
                </div>
              </template>
            </Column>
            <Column
              field="creadoPor"
              header="RESPONSABLE"
              class="hidden 2xl:table-cell"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <UserCheck class="w-3.5 h-3.5 text-gray-400" />
                  <span
                    class="text-[10px] font-black text-gray-400 uppercase tracking-tighter truncate w-20"
                  >
                    {{ slotProps.data.creadoPor?.split("-")[0] || "SISTEMA" }}
                  </span>
                </div>
              </template>
            </Column>
            <Column header="" headerStyle="width: 4rem; text-align: center">
              <template #body="slotProps">
                <Button
                  v-if="canEdit(slotProps.data)"
                  @click="editUser(slotProps.data)"
                  variant="text"
                  rounded
                  class="!text-gray-400 hover:!text-gray-900 dark:hover:!text-white transition-colors"
                  v-tooltip.top="'Editar Perfil'"
                >
                  <template #icon><MoreVertical class="w-5 h-5" /></template>
                </Button>
              </template>
            </Column>
          </DataTable>
        </div>

        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 animate-in zoom-in-95 duration-500"
        >
          <div
            v-for="user in users"
            :key="user.id"
            class="p-6 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#262626] rounded-2xl hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div class="flex justify-between items-start mb-6">
              <div
                class="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-[#222] border border-gray-100 dark:border-[#333] flex items-center justify-center text-gray-400"
              >
                <UserIcon class="w-6 h-6" />
              </div>
              <Tag
                :value="user.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="user.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
            </div>
            <div class="mb-4">
              <h3
                class="font-black text-gray-900 dark:text-white truncate tracking-tight text-lg leading-tight"
              >
                {{ user.nombreUsuario || "Sin Nombre" }}
              </h3>
              <p class="text-xs text-gray-400 font-medium truncate mb-2">
                {{ user.correo }}
              </p>
              <div class="flex items-center gap-2 mt-1">
                <p
                  class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
                >
                  {{ user.rol?.nombre || "SIN ROL" }}
                </p>
              </div>
            </div>

            <div
              class="flex flex-col gap-2 mb-6 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
            >
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Calendar class="w-3 h-3" />
                  Creado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ new Date(user.creadoEn).toLocaleDateString() }}</span
                >
              </div>
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Clock class="w-3 h-3" />
                  Actualizado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ new Date(user.actualizadoEn).toLocaleDateString() }}</span
                >
              </div>
            </div>

            <div
              class="flex justify-end pt-4 border-t border-gray-50 dark:border-white/5"
            >
              <div class="flex items-center gap-2 mr-4" v-if="canEdit(user)">
                <span class="text-[10px] font-black uppercase text-gray-400"
                  >Acceso</span
                >
                <div
                  @click.stop="confirmToggleStatus(user)"
                  class="cursor-pointer"
                >
                  <ToggleSwitch
                    :modelValue="user.estado"
                    :readonly="true"
                    class="scale-75 pointer-events-none"
                  />
                </div>
              </div>
              <Button
                v-if="canEdit(user)"
                @click="editUser(user)"
                label="Gestionar Cuenta"
                variant="text"
                size="small"
                class="!font-black !text-xs !p-0 !text-gray-900 dark:!text-white hover:!underline"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <Dialog
      v-model:visible="userDialog"
      :header="editMode ? 'Editar Perfil' : 'Nuevo Usuario'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
      :dismissableMask="false"
    >
      <div class="flex flex-col gap-8 py-6">
        <!-- Nombre Usuario -->
        <div class="flex flex-col gap-2.5">
          <label
            for="nombreUsuario"
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Nombre Completo</label
          >
          <div class="relative flex items-center group">
            <UserIcon
              class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              id="nombreUsuario"
              v-model="userForm.nombreUsuario"
              placeholder="Ej: Juan Pérez"
              :invalid="
                (submitted && !userForm.nombreUsuario) ||
                !!serverErrors.nombreUsuario
              "
              class="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
            />
          </div>
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !userForm.nombreUsuario"
            >Campo Requerido</small
          >
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-else-if="serverErrors.nombreUsuario"
            >{{ serverErrors.nombreUsuario }}</small
          >
        </div>

        <!-- Correo -->
        <div class="flex flex-col gap-2.5">
          <label
            for="correo"
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Correo Institucional</label
          >
          <div class="relative flex items-center group">
            <Mail
              class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              id="correo"
              v-model="userForm.correo"
              placeholder="nombre@itc.edu.bo"
              :invalid="
                (submitted && !userForm.correo) || !!serverErrors.correo
              "
              class="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
            />
          </div>
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !userForm.correo"
            >Campo Requerido</small
          >
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-else-if="serverErrors.correo"
            >{{ serverErrors.correo }}</small
          >
        </div>

        <div class="flex flex-col gap-4">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >Nivel de Permisos</label
          >
          <div class="grid grid-cols-1 gap-3">
            <div
              v-for="rol in roles"
              :key="rol.id"
              class="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] border border-transparent transition-all cursor-pointer hover:border-gray-200 dark:hover:border-[#333]"
              :class="{
                '!border-[var(--p-primary-500)] !bg-white dark:!bg-[#222] shadow-sm':
                  userForm.rolId === rol.id,
              }"
              @click="userForm.rolId = rol.id"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                  :class="
                    userForm.rolId === rol.id
                      ? 'bg-[var(--p-primary-500)] text-white'
                      : 'bg-gray-200 dark:bg-[#222] text-gray-400'
                  "
                >
                  <Shield class="w-4 h-4" />
                </div>
                <span
                  class="text-sm font-black"
                  :class="
                    userForm.rolId === rol.id
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-400'
                  "
                  >{{ rol.nombre }}</span
                >
              </div>
              <RadioButton
                v-model="userForm.rolId"
                :inputId="rol.id"
                name="role"
                :value="rol.id"
              />
            </div>
          </div>
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-if="submitted && !userForm.rolId"
            >Debe seleccionar un rol</small
          >
          <small
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            v-else-if="serverErrors.rolId"
            >{{ serverErrors.rolId }}</small
          >
        </div>
      </div>

      <template #footer>
        <div
          class="flex gap-4 justify-end p-6 border-t border-gray-50 dark:border-[#262626]"
        >
          <Button
            label="Cancelar"
            variant="text"
            @click="userDialog = false"
            class="!text-gray-400 !font-black !text-xs !tracking-widest !uppercase"
          />
          <Button
            label="Guardar Cambios"
            @click="saveUser"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !tracking-widest !uppercase !px-8 !py-4 !rounded-2xl !shadow-xl hover:!scale-105 transition-all"
          />
        </div>
      </template>
    </Dialog>
    <Dialog
      v-model:visible="statusDialog"
      header="Confirmar Acción"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estás seguro de que deseas
          {{ userToToggle?.estado ? "desactivar" : "activar" }} a
          <span class="font-bold text-gray-900 dark:text-white">{{
            userToToggle?.nombreUsuario || userToToggle?.correo
          }}</span
          >?
        </p>
        <p
          v-if="userToToggle?.estado"
          class="text-xs text-red-500 font-bold mt-2"
        >
          El usuario ya no podrá acceder al sistema.
        </p>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="statusDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            :label="userToToggle?.estado ? 'Desactivar' : 'Activar'"
            @click="executeToggleStatus"
            :class="[
              '!text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg transition-all',
              userToToggle?.estado
                ? '!bg-red-500 hover:!bg-red-600'
                : '!bg-green-500 hover:!bg-green-600',
            ]"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
:deep(.custom-table .p-datatable-thead > tr > th) {
  background: transparent;
  color: #a3a3a3;
  font-size: 10px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  padding: 2rem 1.5rem;
  border-bottom: 2px solid rgba(0, 0, 0, 0.02);
}

.dark :deep(.custom-table .p-datatable-thead > tr > th) {
  color: #666;
  border-bottom-color: #262626;
}

:deep(.custom-table .p-datatable-tbody > tr) {
  background: transparent;
  transition: all 0.3s;
}

:deep(.custom-table .p-datatable-tbody > tr:hover) {
  background: rgba(0, 0, 0, 0.01) !important;
}

.dark :deep(.custom-table .p-datatable-tbody > tr:hover) {
  background: rgba(255, 255, 255, 0.01) !important;
}

:deep(.custom-table .p-datatable-tbody > tr > td) {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.02);
}

.dark :deep(.custom-table .p-datatable-tbody > tr > td) {
  border-bottom-color: #262626;
}

:deep(.custom-dialog .p-dialog-header) {
  padding: 2.5rem 2.5rem 0 2.5rem;
  font-weight: 900;
  font-size: 1.75rem;
  letter-spacing: -0.04em;
}

.dark :deep(.custom-dialog .p-dialog-header),
.dark :deep(.custom-dialog .p-dialog-content),
.dark :deep(.custom-dialog .p-dialog-footer) {
  background: #161616;
  color: white;
}

:deep(.p-paginator) {
  background: transparent !important;
  border: none !important;
  padding: 2rem !important;
}

.dark :deep(.p-paginator) {
  color: #666 !important;
}

.dark :deep(.p-paginator .p-paginator-page),
.dark :deep(.p-paginator .p-paginator-next),
.dark :deep(.p-paginator .p-paginator-last),
.dark :deep(.p-paginator .p-paginator-first),
.dark :deep(.p-paginator .p-paginator-prev) {
  color: #666 !important;
}

.dark :deep(.p-paginator .p-highlight) {
  background: #262626 !important;
  color: white !important;
}
</style>
