<script setup lang="ts">
import { ref } from "vue";
import type { ParaleloForm } from "@/modules/cursos/types";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import Select from "primevue/select";
import Dialog from "primevue/dialog";
import { Plus, Trash2, User, Users, Clock } from "lucide-vue-next";

const props = defineProps<{
  paralelos: ParaleloForm[];
  docentesOptions: any[];
  loadingDocentes?: boolean;
  readonly?: boolean;
}>();

const emit = defineEmits<{
  (e: "updated", paralelos: ParaleloForm[]): void;
  (e: "filter-docentes", query: string): void;
}>();

const showDialog = ref(false);
const editIndex = ref<number | null>(null);

const form = ref<ParaleloForm>({
  codigo: "",
  nombre: "",
  turno: "MANANA",
  capacidadMaxima: 30,
  docenteId: "",
  horarios: [],
});

const turnosOptions = [
  { label: "Mañana", value: "MANANA" },
  { label: "Tarde", value: "TARDE" },
  { label: "Noche", value: "NOCHE" },
];

const abrirCrear = () => {
  editIndex.value = null;
  form.value = {
    codigo: String.fromCharCode(65 + props.paralelos.length), // Auto-generar A, B, C...
    nombre: "Paralelo " + String.fromCharCode(65 + props.paralelos.length),
    turno: "MANANA",
    capacidadMaxima: 30,
    docenteId: "",
    horarios: [],
  };
  showDialog.value = true;
};

const abrirEditar = (index: number) => {
  editIndex.value = index;
  form.value = { ...props.paralelos[index] };
  showDialog.value = true;
};

const guardar = () => {
  const paralelosActualizados = [...props.paralelos];
  if (editIndex.value !== null) {
    paralelosActualizados[editIndex.value] = { ...form.value };
  } else {
    paralelosActualizados.push({ ...form.value });
  }
  emit("updated", paralelosActualizados);
  showDialog.value = false;
};

const eliminar = (index: number) => {
  const paralelosActualizados = [...props.paralelos];
  paralelosActualizados.splice(index, 1);
  emit("updated", paralelosActualizados);
};

const getDocenteName = (id: string) => {
  const d = props.docentesOptions.find((opt) => opt.id === id);
  return d ? d.label : "Sin docente asignado";
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 flex-1">
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        <h3
          class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
        >
          Configuración de Paralelos
        </h3>
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      </div>
      <Button
        v-if="!readonly"
        @click="abrirCrear"
        class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !px-4 !py-2.5 !rounded-xl shadow-lg hover:!scale-105 transition-all flex items-center gap-2"
      >
        <Plus class="w-4 h-4" />
        <span>Nuevo Paralelo</span>
      </Button>
    </div>
    <div
      v-if="paralelos.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 gap-4"
    >
      <div
        v-for="(p, index) in paralelos"
        :key="index"
        @click="!readonly && abrirEditar(index)"
        class="group relative bg-white dark:bg-[#1a1a1a] p-5 rounded-2xl border border-gray-200 dark:border-[#333] hover:border-gray-900 dark:hover:border-white transition-all cursor-pointer"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center shadow-lg"
            >
              <span class="text-white dark:text-gray-900 font-black text-sm">{{
                p.codigo
              }}</span>
            </div>
            <div>
              <h4 class="font-black text-sm text-gray-900 dark:text-white">
                {{ p.nombre }}
              </h4>
              <p
                class="text-[10px] text-gray-400 font-bold uppercase tracking-wider"
              >
                {{
                  turnosOptions.find((t) => t.value === p.turno)?.label ??
                  p.turno
                }}
              </p>
            </div>
          </div>
          <Button
            v-if="!readonly"
            @click.stop="eliminar(index)"
            variant="text"
            class="!p-2 !rounded-lg !text-red-400 hover:!text-red-600 opacity-0 group-hover:opacity-100 transition-all"
          >
            <Trash2 class="w-4 h-4" />
          </Button>
        </div>

        <div class="space-y-3">
          <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <User class="w-3.5 h-3.5" />
            <span class="text-[11px] font-medium truncate">{{
              getDocenteName(p.docenteId)
            }}</span>
          </div>
          <div class="flex items-center justify-between">
            <div
              class="flex items-center gap-2 text-gray-500 dark:text-gray-400"
            >
              <Users class="w-3.5 h-3.5" />
              <span class="text-[11px] font-medium"
                >{{ p.capacidadMaxima }} Estudiantes</span
              >
            </div>
            <div
              class="flex items-center gap-1.5 px-2 py-1 bg-gray-100 dark:bg-white/5 rounded-lg"
            >
              <Clock class="w-3 h-3 text-gray-400" />
              <span class="text-[9px] font-black text-gray-500 uppercase"
                >{{ p.horarios.length }} Bloques</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="!readonly"
      class="p-10 text-center border-2 border-dashed border-gray-100 dark:border-white/5 rounded-3xl"
    >
      <Users class="w-10 h-10 text-gray-200 dark:text-white/5 mx-auto mb-4" />
      <p class="text-sm text-gray-400 font-bold">
        No hay paralelos configurados para este curso
      </p>
      <Button
        @click="abrirCrear"
        variant="text"
        class="!text-gray-900 dark:!text-white !font-black !text-xs !mt-2"
      >
        Haga clic aquí para comenzar
      </Button>
    </div>
    <Dialog
      v-model:visible="showDialog"
      :header="editIndex !== null ? 'Editar Paralelo' : 'Nuevo Paralelo'"
      :modal="true"
      :draggable="false"
      class="!w-[95vw] !max-w-[450px] custom-dialog"
    >
      <div class="space-y-6 py-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1"
              >Código *</label
            >
            <InputText
              v-model="form.codigo"
              placeholder="A"
              class="!rounded-xl !bg-gray-50 dark:!bg-white/5 !border-none"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1"
              >Turno *</label
            >
            <Select
              v-model="form.turno"
              :options="turnosOptions"
              optionLabel="label"
              optionValue="value"
              class="!rounded-xl !bg-gray-50 dark:!bg-white/5 !border-none"
            />
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1"
            >Nombre del Paralelo *</label
          >
          <InputText
            v-model="form.nombre"
            placeholder="Ej: Paralelo A"
            class="!rounded-xl !bg-gray-50 dark:!bg-white/5 !border-none"
          />
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1"
            >Docente Asignado *</label
          >
          <Select
            v-model="form.docenteId"
            :options="docentesOptions"
            optionLabel="label"
            optionValue="id"
            :filter="true"
            :loading="loadingDocentes"
            @filter="(e) => emit('filter-docentes', e.value)"
            placeholder="Seleccionar docente..."
            class="!rounded-xl !bg-gray-50 dark:!bg-white/5 !border-none"
          />
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1"
            >Capacidad Máxima *</label
          >
          <InputNumber
            v-model="form.capacidadMaxima"
            :min="1"
            :max="200"
            showButtons
            class="w-full"
            inputClass="!rounded-xl !bg-gray-50 dark:!bg-white/5 !border-none"
          />
        </div>
      </div>

      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="showDialog = false"
            class="!text-gray-400 !font-black !text-xs"
          />
          <Button
            :label="editIndex !== null ? 'Actualizar' : 'Agregar Paralelo'"
            @click="guardar"
            :disabled="!form.codigo || !form.nombre || !form.docenteId"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-6 !py-3 !rounded-xl"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>
