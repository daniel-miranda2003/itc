import { computed, type Ref } from "vue";

export function usePasswordValidation(password: Ref<string>) {
  const minLength = computed(() => password.value.length >= 8);
  const hasUppercase = computed(() => /[A-Z]/.test(password.value));
  const hasLowercase = computed(() => /[a-z]/.test(password.value));
  const hasNumber = computed(() => /[0-9]/.test(password.value));

  const isValid = computed(
    () =>
      minLength.value &&
      hasUppercase.value &&
      hasLowercase.value &&
      hasNumber.value,
  );

  const rules = computed(() => [
    { key: "minLength", label: "Mínimo 8 caracteres", valid: minLength.value },
    {
      key: "uppercase",
      label: "Al menos una mayúscula",
      valid: hasUppercase.value,
    },
    {
      key: "lowercase",
      label: "Al menos una minúscula",
      valid: hasLowercase.value,
    },
    { key: "number", label: "Al menos un número", valid: hasNumber.value },
  ]);

  return { minLength, hasUppercase, hasLowercase, hasNumber, isValid, rules };
}
