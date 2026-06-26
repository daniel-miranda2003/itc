<script setup lang="ts">
defineProps<{
  filas?: number;
  columnas?: number;
  etiquetas?: string[];
}>();
</script>

<template>
  <div class="overflow-x-auto rounded-xl">
    <table class="w-full text-left text-sm">
      <thead>
        <tr>
          <th
            v-for="(label, i) in etiquetas ?? []"
            :key="i"
            class="px-5 py-4 animate-pulse border-b border-gray-100 dark:border-[#262626]"
            style="background: var(--color-background-secondary)"
          >
            <span class="text-transparent select-none">{{ label }}</span>
          </th>
          <th
            v-for="i in !etiquetas ? (columnas ?? 7) : 0"
            :key="'g-' + i"
            class="px-5 py-4 animate-pulse border-b border-gray-100 dark:border-[#262626]"
            style="background: var(--color-background-secondary)"
          >
            <span class="text-transparent select-none">Columna</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="r in filas ?? 8"
          :key="r"
          class="border-b border-gray-100 dark:border-[#262626] last:border-b-0"
        >
          <td
            v-for="c in etiquetas?.length ?? columnas ?? 7"
            :key="c"
            class="px-5 py-4 animate-pulse"
            :class="
              r % 2 === 0
                ? 'bg-gray-50/80 dark:bg-white/[0.02]'
                : ''
            "
          />
        </tr>
      </tbody>
    </table>
  </div>
</template>
