<script setup lang="ts">
import {
  IconEye,
  IconEdit,
  IconTrash,
  IconUserCircle,
} from "@tabler/icons-vue";

withDefaults(
  defineProps<{
    showView?: boolean;
    showEdit?: boolean;
    showDelete?: boolean;
    showDetail?: boolean;
  }>(),
  {
    showView: true,
    showEdit: true,
    showDelete: false,
    showDetail: false,
  },
);

const emit = defineEmits<{
  view: [];
  edit: [];
  delete: [];
  detail: [];
}>();
</script>

<template>
  <div class="table-row-actions" @click.stop>
    <button
      v-if="showDetail"
      type="button"
      class="table-row-action-btn"
      aria-label="Panel"
      title="Ver panel completo"
      @click="emit('detail')"
    >
      <IconUserCircle :size="18" stroke="1.75" />
    </button>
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
      v-if="showEdit"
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
