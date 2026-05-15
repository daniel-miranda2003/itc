<script setup lang="ts">
import { IconEye, IconEdit, IconTrash } from "@tabler/icons-vue";

withDefaults(
  defineProps<{
    showView?: boolean;
    showDelete?: boolean;
  }>(),
  {
    showView: true,
    showDelete: false,
  },
);

const emit = defineEmits<{
  view: [];
  edit: [];
  delete: [];
}>();
</script>

<template>
  <div class="table-row-actions" @click.stop>
    <button
      v-if="showView"
      type="button"
      class="table-row-action-btn"
      aria-label="Ver"
      @click="emit('view')"
    >
      <IconEye :size="18" stroke="1.75" />
    </button>
    <button
      type="button"
      class="table-row-action-btn"
      aria-label="Editar"
      @click="emit('edit')"
    >
      <IconEdit :size="18" stroke="1.75" />
    </button>
    <button
      v-if="showDelete"
      type="button"
      class="table-row-action-btn table-row-action-btn--danger"
      aria-label="Eliminar"
      @click="emit('delete')"
    >
      <IconTrash :size="18" stroke="1.75" />
    </button>
  </div>
</template>
