import { computed, ref, watch } from "vue";
import { usePreferredDark } from "@vueuse/core";

type ThemeMode = "light" | "dark";

const STORAGE_KEY = "itc-theme";
const preferredDark = usePreferredDark();
const storedTheme = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
const mode = ref<ThemeMode>(
  storedTheme ?? (preferredDark.value ? "dark" : "light"),
);

const applyTheme = (value: ThemeMode) => {
  document.documentElement.classList.toggle("dark", value === "dark");
  localStorage.setItem(STORAGE_KEY, value);
};

watch(mode, applyTheme, { immediate: true });

export const useTheme = () => {
  const isDark = computed(() => mode.value === "dark");
  const toggleTheme = () => {
    mode.value = isDark.value ? "light" : "dark";
  };

  return {
    mode,
    isDark,
    toggleTheme,
  };
};
