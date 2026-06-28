<script setup lang="ts">
import { estadoChips } from "@/shared/constants/table";
import { ref, computed } from "vue";
import type { Usuario, UsuarioForm } from "@/modules/usuarios/types";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Dialog from "primevue/dialog";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import { useUsers } from "@/modules/usuarios/composables/useUsers";
import RadioButton from "primevue/radiobutton";
import { userService } from "@/modules/usuarios/services/userService";
import { usePerfil } from "@/modules/auth/composables/usePerfil";
import {
  Plus,
  LayoutGrid,
  List,
  User as UserIcon,
  Calendar,
  Shield,
  Eye,
  Edit2,
  Clock,
} from "lucide-vue-next";
import ToggleSwitch from "primevue/toggleswitch";
import type { ServerErrors } from "@/modules/usuarios/types";
import SummaryBar from "@/shared/components/table/SummaryBar.vue";
import SearchField from "@/shared/components/table/SearchField.vue";
import FilterChips from "@/shared/components/table/FilterChips.vue";
import StatusPill from "@/shared/components/table/StatusPill.vue";
import EntityCell from "@/shared/components/table/EntityCell.vue";
import DetalleUsuarioDialog from "@/modules/usuarios/components/DetalleUsuarioDialog.vue";
import RowsPerPage from "@/shared/components/table/RowsPerPage.vue";
import PaginationBar from "@/shared/components/table/PaginationBar.vue";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";
import { usePermiso } from "@/shared/composables/usePermiso";
const toast = useToast();
const estadoChipItems = estadoChips();
const { user: currentUser } = usePerfil();
const { can, isAdministrador } = usePermiso();
const {
  users,
  loading,
  roles,
  lazyParams,
  isTableView,
  fetchUsers,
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

const summaryMetrics = computed(() => {
  const activosPag = users.value.filter((u) => u.estado).length;
  const inactivosPag = users.value.filter((u) => !u.estado).length;
  return [
    { label: "Total en catalogo", value: users.value?.length || 0 },
    { label: "Activos", value: activosPag },
    { label: "Inactivos", value: inactivosPag },
  ] as const;
});

const viewDialog = ref(false);
const userView = ref<Usuario | null>(null);

const cardPage = ref(0);
const rowsPerPage = ref(10);
const paginatedUsers = computed(() =>
  users.value.slice(
    cardPage.value * rowsPerPage.value,
    (cardPage.value + 1) * rowsPerPage.value,
  ),
);

const viewUser = (u: Usuario) => {
  userView.value = u;
  viewDialog.value = true;
};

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
  submitted.value = false;
  serverErrors.value = {};
  userDialog.value = true;
};

const saveUser = async () => {
  submitted.value = true;
  serverErrors.value = {};

  const newErrors: Record<string, string> = {};
  if (!userForm.value.nombreUsuario)
    newErrors.nombreUsuario = "El nombre es obligatorio";
  if (!userForm.value.correo) newErrors.correo = "El correo es obligatorio";
  if (!userForm.value.rolId) newErrors.rolId = "Debe seleccionar un rol";

  if (Object.keys(newErrors).length > 0) {
    serverErrors.value = newErrors;
    return;
  }

  try {
    if (editMode.value) {
      await userService.update(userForm.value.id!, {
        correo: userForm.value.correo,
        nombreUsuario: userForm.value.nombreUsuario,
        rolId: userForm.value.rolId,
        estado: userForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Exito",
        detail: "Usuario actualizado",
        life: 3000,
      });
    } else {
      await userService.create(userForm.value);
      toast.add({
        severity: "success",
        summary: "Exito",
        detail: "Usuario creado",
        life: 3000,
      });
    }
    userDialog.value = false;
    fetchUsers();
  } catch (error: any) {
    if (
      error.response?.data?.errors &&
      Array.isArray(error.response.data.errors)
    ) {
      serverErrors.value = error.response.data.errors.reduce(
        (
          acc: Record<string, string>,
          curr: { path: string; message: string },
        ) => {
          acc[curr.path] = curr.message;
          return acc;
        },
        {} as Record<string, string>,
      );
    }
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error al guardar",
      life: 3000,
    });
  }
};

const statusDialog = ref(false);
const userToToggle = ref<Usuario | null>(null);

const confirmToggleStatus = (user: Usuario) => {
  if (user.id === currentUser.value?.id) {
    toast.add({
      severity: "warn",
      summary: "Accion Denegada",
      detail: "No puedes desactivar tu propio usuario",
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
      summary: "Exito",
      detail: "Estado actualizado",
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

const confirmBulkDisable = async () => {
  if (!selectedUsers.value.length) return;
  try {
    const ids = selectedUsers.value
      .filter((u) => u.id !== currentUser.value?.id)
      .map((u) => u.id);

    if (ids.length === 0) {
      toast.add({
        severity: "warn",
        summary: "Accion Denegada",
        detail: "No se seleccionaron usuarios validos para desactivar",
        life: 3000,
      });
      return;
    }

    await userService.bulkDisable(ids);
    toast.add({
      severity: "success",
      summary: "Exito",
      detail: "Usuarios desactivados",
      life: 3000,
    });
    selectedUsers.value = [];
    fetchUsers();
  } catch (error: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: error.response?.data?.message || "Error en desactivacion masiva",
      life: 3000,
    });
  }
};

const canEdit = (user: Usuario) => {
  if (isAdministrador.value) return true;
  return user.id === currentUser.value?.id;
};
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div class="flex items-center gap-3">
        <div>
          <h1
            class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
          >
            Gestion de Usuarios
          </h1>
          <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
            Administracion de accesos y perfiles.
          </p>
        </div>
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
          v-if="can('usuarios:crear')"
          @click="openNew"
          label="Nuevo Usuario"
          class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !rounded-xl !px-6 !py-3 !font-black !shadow-lg hover:!scale-105 transition-transform shrink-0"
        >
          <template #icon><Plus class="w-5 h-5 mr-2" /></template>
        </Button>
        <PermisoBadge v-else />
      </div>
    </header>

    <div
      v-if="selectedUsers.length > 0 && can('usuarios:estado')"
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
        label="Desactivar"
        severity="danger"
        class="!font-black !rounded-xl !px-6"
      />
    </div>

    <div class="table-list-card">
      <SummaryBar :metrics="summaryMetrics" />
      <div class="table-list-toolbar">
        <div class="table-toolbar-row">
          <SearchField
            v-model="lazyParams.filters.global.value"
            placeholder="Buscar usuario, correo o rol..."
            @input="onFilter"
          />
          <RowsPerPage
            v-model="rowsPerPage"
            label="Filas"
            @update:model-value="cardPage = 0"
          />
        </div>
        <div class="table-toolbar-row">
          <FilterChips
            v-model="lazyParams.filters.estado"
            :chips="estadoChipItems"
            @change="onFilter"
          />
        </div>
      </div>

      <div v-if="loading" class="p-6">
        <DataTable :value="Array(rowsPerPage).fill({})" class="p-datatable-sm">
          <Column selectionMode="multiple" headerStyle="width: 3rem" />
          <Column header="#" headerStyle="width: 3.5rem"
            ><template #body><Skeleton width="1.5rem" /></template
          ></Column>
          <Column header="Usuario"
            ><template #body><Skeleton width="180px" /></template
          ></Column>
          <Column header="Rol"
            ><template #body><Skeleton width="80px" /></template
          ></Column>
          <Column header="Estado"
            ><template #body><Skeleton width="72px" /></template
          ></Column>
          <Column header="Registro" class="hidden lg:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="UIt. Actividad" class="hidden xl:table-cell"
            ><template #body><Skeleton width="120px" /></template
          ></Column>
          <Column header="Responsable" class="hidden 2xl:table-cell"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
          <Column header="" headerStyle="width: 7.5rem"
            ><template #body><Skeleton width="100px" /></template
          ></Column>
        </DataTable>
      </div>

      <div
        v-else-if="users.length === 0"
        class="flex flex-col items-center justify-center py-16 px-4 text-center"
      >
        <div
          class="w-20 h-20 mb-6 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center"
        >
          <UserIcon class="w-10 h-10 text-gray-400" />
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">
          Sin usuarios
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
          No se encontraron usuarios que coincidan con la busqueda.
        </p>
      </div>

      <div v-else-if="isTableView" class="animate-in fade-in duration-500">
        <DataTable
          v-model:selection="selectedUsers"
          :value="users"
          :sortField="lazyParams.sortField"
          :sortOrder="lazyParams.sortOrder"
          @sort="onSort($event as any)"
          :paginator="true"
          :rows="rowsPerPage"
          class="table-datatable"
          dataKey="id"
          responsiveLayout="scroll"
        >
          <Column
            v-if="can('usuarios:estado')"
            selectionMode="multiple"
            headerStyle="width: 4rem; padding-left: 1.5rem"
          ></Column>
          <Column header="USUARIO">
            <template #body="slotProps">
              <EntityCell
                :initial="slotProps.data.nombreUsuario"
                :title="slotProps.data.nombreUsuario || 'Sin Nombre'"
                :subtitles="[slotProps.data.correo]"
                :row-index="slotProps.index"
              />
            </template>
          </Column>
          <Column field="rol.nombre" header="ROL" sortable>
            <template #body="slotProps">
              <Tag
                :value="slotProps.data.rol?.nombre"
                severity="info"
                class="!text-[10px] !font-black"
              />
            </template>
          </Column>
          <Column field="estado" header="ESTADO" sortable>
            <template #body="slotProps">
              <StatusPill
                :active="slotProps.data.estado"
                :readonly="!can('usuarios:estado')"
                @click="
                  can('usuarios:estado') &&
                  confirmToggleStatus(slotProps.data)
                "
              />
            </template>
          </Column>
          <Column
            field="creadoEn"
            header="REGISTRO"
            sortable
            class="hidden lg:table-cell"
          >
            <template #body="slotProps">
              <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                slotProps.data.creadoEn
              }}</span>
            </template>
          </Column>
          <Column
            field="actualizadoEn"
            header="ULT. ACTIVIDAD"
            sortable
            class="hidden xl:table-cell"
          >
            <template #body="slotProps">
              <span class="text-[11px] font-bold text-gray-500 uppercase">{{
                slotProps.data.actualizadoEn
              }}</span>
            </template>
          </Column>
          <Column
            field="creadoPor"
            header="RESPONSABLE"
            class="hidden 2xl:table-cell"
          >
            <template #body="slotProps">
              <span class="text-[10px] font-black text-gray-400 uppercase">{{
                slotProps.data.creadoPorUser?.nombreUsuario || "SISTEMA"
              }}</span>
            </template>
          </Column>
          <Column header="" headerStyle="width: 10rem; text-align: right">
            <template #body="slotProps">
              <div class="flex items-center gap-1 justify-end">
                <PermisoBadge
                  v-if="!can('usuarios:ver') && can('usuarios:listar')"
                />
                <button
                  v-if="can('usuarios:ver')"
                  @click.stop="viewUser(slotProps.data)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                >
                  <Eye class="w-3.5 h-3.5 shrink-0" />
                  <span>Ver</span>
                </button>
                <PermisoBadge
                  v-if="!can('usuarios:editar') && can('usuarios:listar')"
                />
                <button
                  v-if="can('usuarios:editar') && canEdit(slotProps.data)"
                  @click.stop="editUser(slotProps.data)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
                >
                  <Edit2 class="w-3.5 h-3.5 shrink-0" />
                  <span>Editar</span>
                </button>
              </div>
            </template>
          </Column>
        </DataTable>
      </div>

      <div v-else class="animate-in zoom-in-95 duration-500">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          <div
            v-for="user in paginatedUsers"
            :key="user.id"
            class="flex flex-col p-5 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#262626] hover:shadow-xl transition-all group relative overflow-hidden"
            :class="[
              'border-l-[3px]',
              user.estado
                ? 'border-l-primary-500'
                : 'border-l-gray-300 dark:border-l-gray-600',
            ]"
          >
            <div class="flex justify-between items-start mb-4">
              <div
                :class="[
                  'w-11 h-11 rounded-xl flex items-center justify-center font-black text-base border transition-colors shrink-0',
                  user.estado
                    ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/20 text-primary-600 dark:text-primary-400'
                    : 'bg-gray-100 dark:bg-[#222] border-gray-200 dark:border-[#333] text-gray-400',
                ]"
              >
                {{ user.nombreUsuario?.charAt(0).toUpperCase() }}
              </div>
              <Tag
                :value="user.estado ? '● Activo' : 'Inactivo'"
                :severity="'secondary'"
                class="!text-[9px] !font-black shrink-0"
                :class="
                  user.estado
                    ? '!text-primary-600 !bg-primary-50 dark:!text-primary-400 dark:!bg-primary-900/10'
                    : ''
                "
              />
            </div>
            <h3
              class="font-black text-gray-900 dark:text-white text-sm leading-snug mb-0.5"
            >
              {{ user.nombreUsuario || "Sin Nombre" }}
            </h3>
            <p class="text-xs text-gray-400 font-medium line-clamp-1 mb-1">
              {{ user.correo }}
            </p>
            <p
              class="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4"
            >
              {{ user.rol?.nombre || "USUARIO" }}
            </p>

            <div
              class="flex flex-col gap-2 mb-4 p-3 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5"
            >
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Calendar class="w-3 h-3" /> Registro
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ user.creadoEn }}</span
                >
              </div>
              <div class="flex items-center justify-between">
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Clock class="w-3 h-3" /> Actualizado
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ user.actualizadoEn }}</span
                >
              </div>
              <div
                v-if="user.actualizadoPorUser"
                class="flex items-center justify-between"
              >
                <div
                  class="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-wider"
                >
                  <Shield class="w-3 h-3" /> Responsable
                </div>
                <span
                  class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                  >{{ user.actualizadoPorUser?.nombreUsuario || "—" }}</span
                >
              </div>
            </div>

            <div
              class="mt-auto flex items-center justify-between pt-3 border-t border-gray-50 dark:border-white/5"
            >
              <button
                @click.stop="
                  can('usuarios:estado') && confirmToggleStatus(user)
                "
                class="flex items-center gap-1.5 cursor-pointer"
              >
                <ToggleSwitch
                  :modelValue="user.estado"
                  :readonly="true"
                  class="scale-75 pointer-events-none"
                />
                <span
                  :class="[
                    'text-xs font-black uppercase transition-colors',
                    user.estado ? 'text-[#1D9E75]' : 'text-gray-400',
                  ]"
                  >{{ user.estado ? "Activo" : "Inactivo" }}</span
                >
              </button>
              <div class="flex items-center gap-1.5">
                <PermisoBadge
                  v-if="!can('usuarios:ver') && can('usuarios:listar')"
                />
                <button
                  v-if="can('usuarios:ver')"
                  @click.stop="viewUser(user)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-[#222] text-gray-700 dark:text-gray-300 text-xs font-black hover:bg-gray-200 dark:hover:bg-[#333] transition-colors border border-gray-200 dark:border-[#2a2a2a]"
                >
                  <Eye class="w-3.5 h-3.5 shrink-0" />
                  <span>Ver</span>
                </button>
                <PermisoBadge
                  v-if="!can('usuarios:editar') && can('usuarios:listar')"
                />
                <button
                  v-if="can('usuarios:editar') && canEdit(user)"
                  @click.stop="editUser(user)"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black hover:opacity-80 transition-opacity border border-transparent"
                >
                  <Edit2 class="w-3.5 h-3.5 shrink-0" />
                  <span>Editar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <PaginationBar
          :total="users.length"
          :page="cardPage"
          :rows-per-page="rowsPerPage"
          @update:page="cardPage = $event"
        />
      </div>
    </div>

    <DetalleUsuarioDialog
      :visible="viewDialog"
      :usuario="userView"
      @update:visible="viewDialog = $event"
      @edit="
        viewDialog = false;
        editUser(userView!);
      "
    />

    <Dialog
      v-model:visible="userDialog"
      :header="editMode ? 'Editar Perfil' : 'Nuevo Usuario'"
      :modal="true"
      class="p-fluid !w-[90vw] !max-w-[450px] custom-dialog"
      :draggable="false"
      :dismissableMask="false"
    >
      <div class="flex flex-col gap-6 py-4">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Nombre Completo <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="userForm.nombreUsuario"
            placeholder="Ej: Juan Perez"
            :invalid="submitted && !!serverErrors.nombreUsuario"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
          <small
            v-if="submitted && serverErrors.nombreUsuario"
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            >{{ serverErrors.nombreUsuario }}</small
          >
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Correo Institucional <span class="text-red-500">*</span></label
          >
          <InputText
            v-model="userForm.correo"
            placeholder="nombre@itc.edu.bo"
            :invalid="submitted && !!serverErrors.correo"
            :disabled="editMode"
            class="w-full !py-3.5 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
          />
          <small
            v-if="submitted && serverErrors.correo"
            class="text-red-500 text-[10px] font-black uppercase ml-1"
            >{{ serverErrors.correo }}</small
          >
        </div>

        <div class="flex flex-col gap-3">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1"
            >Rol de Acceso <span class="text-red-500">*</span></label
          >
          <div class="grid grid-cols-1 gap-2">
            <div
              v-for="rol in roles"
              :key="rol.id"
              @click="userForm.rolId = rol.id"
              class="flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer bg-white dark:bg-[#1a1a1a]"
              :class="
                userForm.rolId === rol.id
                  ? 'border-gray-900 dark:border-white shadow-sm'
                  : 'border-gray-100 dark:border-[#262626] hover:border-gray-200 dark:hover:border-[#333]'
              "
            >
              <span
                class="text-[11px] font-black uppercase tracking-widest"
                :class="
                  userForm.rolId === rol.id
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-400'
                "
                >{{ rol.nombre }}</span
              >
              <RadioButton
                v-model="userForm.rolId"
                :inputId="rol.id"
                name="role"
                :value="rol.id"
              />
            </div>
          </div>
          <small
            v-if="submitted && serverErrors.rolId"
            class="text-red-500 text-[10px] font-black uppercase ml-1"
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
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            label="Guardar Cambios"
            @click="saveUser"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-2xl !shadow-xl hover:!scale-105 transition-all"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="statusDialog"
      header="Confirmar Accion"
      :modal="true"
      :draggable="false"
      class="!w-[90vw] !max-w-[400px] custom-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estas seguro de que deseas
          {{ userToToggle?.estado ? "desactivar" : "activar" }} a
          <span class="font-bold text-gray-900 dark:text-white">{{
            userToToggle?.nombreUsuario || userToToggle?.correo
          }}</span
          >?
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
:deep(.custom-dialog .p-dialog-header) {
  padding: 2.5rem 2.5rem 0 2.5rem;
  font-weight: 900;
  font-size: 1.75rem;
  letter-spacing: -0.04em;
}
:deep(.custom-dialog) {
  --color-avatar-0-bg: var(--p-primary-100);
  --color-avatar-0-fg: var(--p-primary-900);
  --color-avatar-1-bg: var(--p-surface-100);
  --color-avatar-1-fg: var(--p-surface-700);
  --color-avatar-2-bg: var(--p-primary-50);
  --color-avatar-2-fg: var(--p-primary-600);
}
.dark :deep(.custom-dialog .p-dialog-header),
.dark :deep(.custom-dialog .p-dialog-content),
.dark :deep(.custom-dialog .p-dialog-footer) {
  background: #161616;
  color: white;
}

:deep(.p-invalid)::placeholder {
  color: #9ca3af !important;
}
</style>
