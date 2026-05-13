<script setup lang="ts">
import { ref } from "vue";
import type { ParaleloForm } from "@/modules/cursos/types";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import { Plus, Trash2, X } from "lucide-vue-next";

const props = defineProps<{
  paralelos: ParaleloForm[];
  readonly?: boolean;
}>();

const emit = defineEmits<{
  (e: "updated", paralelos: ParaleloForm[]): void;
}>();

const nuevoTurno = ref("");

const agregarTurno = () => {
  const turnoTrim = nuevoTurno.value.trim();
  if (!turnoTrim) return;
  
  const yaExiste = props.paralelos.some(
    p => p.turno.toLowerCase() === turnoTrim.toLowerCase()
  );
  if (yaExiste) return;

  const codigo = turnoTrim.charAt(0).toUpperCase();
  const paralelosActualizados = [...props.paralelos, {
    codigo,
    nombre: turnoTrim,
    turno: turnoTrim,
    horarios: [],
  }];
  
  emit("updated", paralelosActualizados);
  nuevoTurno.value = "";
};

const eliminarTurno = (index: number) => {
  const paralelosActualizados = [...props.paralelos];
  paralelosActualizados.splice(index, 1);
  emit("updated", paralelosActualizados);
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3 class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4">
        Paralelos / Turnos
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <!-- Input para agregar nuevo turno -->
    <div v-if="!readonly" class="flex gap-2">
      <InputText
        v-model="nuevoTurno"
        placeholder="Ej: Mañana, Sábados, Fin de semana..."
        class="flex-1 !py-3 !rounded-xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white"
        @keyup.enter="agregarTurno"
      />
      <Button
        @click="agregarTurno"
        :disabled="!nuevoTurno.trim()"
        class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-bold !text-sm !px-6 !py-3 !rounded-xl shadow-lg hover:!scale-105 transition-transform flex items-center gap-2"
      >
        <Plus class="w-4 h-4" />
        <span>Agregar</span>
      </Button>
    </div>

    <!-- Lista de turnos agregados -->
    <div v-if="paralelos.length > 0" class="space-y-3">
      <div
        v-for="(paralelo, index) in paralelos"
        :key="index"
        class="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-200 dark:border-[#333] group hover:border-gray-300 dark:hover:border-[#444] transition-all"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gray-900 dark:bg-white flex items-center justify-center">
            <span class="text-white dark:text-gray-900 font-black text-sm">{{ paralelo.codigo }}</span>
          </div>
          <div>
            <p class="font-black text-sm text-gray-900 dark:text-white">{{ paralelo.nombre }}</p>
            <p class="text-[10px] text-gray-400 font-bold">{{ paralelo.horarios.length }} horario(s) configurado(s)</p>
          </div>
        </div>
        <Button
          v-if="!readonly"
          @click="eliminarTurno(index)"
          variant="text"
          class="!p-2 !rounded-xl !text-red-400 hover:!text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <div
      v-if="paralelos.length === 0 && !readonly"
      class="p-6 text-center border-2 border-dashed border-gray-200 dark:border-[#333] rounded-2xl"
    >
      <p class="text-sm text-gray-400 font-bold">Agregue al menos un turno/paralelo</p>
    </div>
  </div>
</template>
    </Dialog>
  </div>
</template>
