<script setup lang="ts">
import { ref, computed, watch } from "vue";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Select from "primevue/select";
import RadioButton from "primevue/radiobutton";
import { useToast } from "primevue/usetoast";
import { matriculaService } from "@/modules/matricula/services/matriculaService";
import type {
  MatriculaEstudiante,
  CursoSelect,
  ParaleloSelect,
} from "@/modules/matricula/types";
import { Edit2, Loader2, GraduationCap, Users } from "lucide-vue-next";

const props = defineProps<{
  matricula: MatriculaEstudiante | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "saved"): void;
}>();

const toast = useToast();
const saving = ref(false);
const cursos = ref<CursoSelect[]>([]);
const paralelos = ref<ParaleloSelect[]>([]);
const loadingCursos = ref(false);
const loadingParalelos = ref(false);

const selectedCursoId = ref("");
const selectedParaleloId = ref("");
const selectedTipoPago = ref<"CONTADO" | "MENSUAL">("MENSUAL");

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});

const selectedParalelo = computed(() =>
  paralelos.value.find((p) => p.id === selectedParaleloId.value),
);

watch(dialogVisible, async (v) => {
  if (v && props.matricula) {
    await loadCursos();
    selectedCursoId.value = props.matricula.paralelo?.cursos?.id || "";
    selectedParaleloId.value = props.matricula.paraleloId;
    selectedTipoPago.value = props.matricula.tipoPago;
    if (selectedCursoId.value) {
      await loadParalelos(selectedCursoId.value);
    }
  }
});

const loadCursos = async () => {
  loadingCursos.value = true;
  try {
    const res = await matriculaService.getCursos();
    cursos.value = Array.isArray(res.data) ? res.data : [];
  } catch {
    cursos.value = [];
  } finally {
    loadingCursos.value = false;
  }
};

const loadParalelos = async (cursoId: string) => {
  loadingParalelos.value = true;
  try {
    const res = await matriculaService.getParalelosByCurso(cursoId);
    paralelos.value = Array.isArray(res.data) ? res.data : [];
  } catch {
    paralelos.value = [];
  } finally {
    loadingParalelos.value = false;
  }
};

const onCursoChange = async () => {
  selectedParaleloId.value = "";
  paralelos.value = [];
  if (selectedCursoId.value) {
    await loadParalelos(selectedCursoId.value);
  }
};

const hasChanges = computed(() => {
  if (!props.matricula) return false;
  return (
    selectedParaleloId.value !== props.matricula.paraleloId ||
    selectedTipoPago.value !== props.matricula.tipoPago
  );
});

const canSave = computed(() => {
  return selectedParaleloId.value && hasChanges.value && !saving.value;
});

const save = async () => {
  if (!props.matricula || !canSave.value) return;
  saving.value = true;
  try {
    await matriculaService.updateMatricula(props.matricula.id, {
      paraleloId: selectedParaleloId.value,
      tipoPago: selectedTipoPago.value,
    });
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Matrícula actualizada correctamente",
      life: 3000,
    });
    emit("saved");
    dialogVisible.value = false;
  } catch (error: any) {
    const detail =
      error.response?.data?.message || "Error al actualizar matrícula";
    toast.add({ severity: "error", summary: "Error", detail, life: 5000 });
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    header="Editar Matrícula"
    class="!w-[95vw] !max-w-[520px]"
  >
    <div class="space-y-6 py-4">
      <div class="flex flex-col gap-2">
        <label
          class="text-[10px] font-black text-gray-400 uppercase tracking-wider"
          >Curso</label
        >
        <Select
          v-model="selectedCursoId"
          :options="cursos"
          optionValue="id"
          optionLabel="nombre"
          placeholder="Seleccionar curso"
          :loading="loadingCursos"
          filter
          :filterFields="['nombre', 'programas.nombre']"
          class="w-full"
          @change="onCursoChange"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label
          class="text-[10px] font-black text-gray-400 uppercase tracking-wider"
          >Paralelo</label
        >
        <Select
          v-model="selectedParaleloId"
          :options="paralelos"
          optionValue="id"
          optionLabel="nombre"
          placeholder="Seleccionar paralelo"
          :loading="loadingParalelos"
          :disabled="!selectedCursoId"
          filter
          class="w-full"
        >
          <template #option="slotProps">
            <div class="flex items-center justify-between w-full gap-3">
              <div class="flex items-center gap-2 min-w-0">
                <GraduationCap class="w-4 h-4 text-primary-500 shrink-0" />
                <span class="text-sm font-bold truncate">{{
                  slotProps.option.nombre
                }}</span>
                <span class="text-xs text-gray-400"
                  >· {{ slotProps.option.turno }}</span
                >
              </div>
              <div
                v-if="slotProps.option.capacidadMaxima"
                class="flex items-center gap-1 shrink-0 text-[10px] font-bold"
                :class="
                  (slotProps.option.matriculasCount ?? 0) >=
                  slotProps.option.capacidadMaxima
                    ? 'text-red-500'
                    : 'text-green-600'
                "
              >
                <Users class="w-3 h-3" />
                {{ slotProps.option.matriculasCount ?? 0 }}/{{
                  slotProps.option.capacidadMaxima
                }}
              </div>
            </div>
          </template>
        </Select>
        <p
          v-if="selectedParalelo && selectedParalelo.capacidadMaxima"
          class="text-[10px] text-gray-400 flex items-center gap-1 mt-1"
        >
          <Users class="w-3 h-3" />
          Cupos: {{ selectedParalelo.matriculasCount ?? 0 }}/{{
            selectedParalelo.capacidadMaxima
          }}
        </p>
      </div>

      <div class="flex flex-col gap-2">
        <label
          class="text-[10px] font-black text-gray-400 uppercase tracking-wider"
          >Tipo de Pago</label
        >
        <div class="flex gap-4">
          <label class="flex items-center gap-2 cursor-pointer">
            <RadioButton
              v-model="selectedTipoPago"
              inputId="tp-contado"
              value="CONTADO"
            />
            <span class="text-sm font-bold text-gray-900 dark:text-white"
              >Contado</span
            >
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <RadioButton
              v-model="selectedTipoPago"
              inputId="tp-mensual"
              value="MENSUAL"
            />
            <span class="text-sm font-bold text-gray-900 dark:text-white"
              >Mensual</span
            >
          </label>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <Button
          label="Cancelar"
          variant="text"
          @click="dialogVisible = false"
          class="!text-gray-400 !font-black !text-xs !uppercase"
        />
        <Button
          :label="saving ? 'Guardando…' : 'Guardar Cambios'"
          :disabled="!canSave"
          @click="save"
          class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !rounded-xl"
        >
          <template #icon>
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
            <Edit2 v-else class="w-4 h-4" />
          </template>
        </Button>
      </div>
    </template>
  </Dialog>
</template>
