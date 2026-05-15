<script setup lang="ts">
import InputText from "primevue/inputtext";
import { IconSearch } from "@tabler/icons-vue";

const model = defineModel<string | null>({ default: null });

defineProps<{
  placeholder: string;
}>();

const emit = defineEmits<{
  input: [];
}>();
</script>

<template>
  <div class="table-search-wrap">
    <IconSearch class="table-search-icon" :size="18" stroke="1.75" />
    <InputText
      v-model="model"
      type="text"
      :placeholder="placeholder"
      class="w-full"
      @input="emit('input')"
    />
  </div>
</template>
