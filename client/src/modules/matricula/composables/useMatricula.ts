import {
  ref,
  reactive,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
} from "vue";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { matriculaService } from "@/modules/matricula/services/matriculaService";
import type {
  Estudiante,
  EstudianteForm,
  ContactoForm,
  MatriculaForm,
  CursoSelect,
  ParaleloSelect,
  CreateMatriculaRequest,
} from "@/modules/matricula/types";

const MIN_AGE = 12;

function calcularEdad(fecha: Date | null): number | null {
  if (!fecha) return null;
  const hoy = new Date();
  const fechaNac = new Date(fecha);
  if (fechaNac > hoy) return null;
  let edad = hoy.getFullYear() - fechaNac.getFullYear();
  const m = hoy.getMonth() - fechaNac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
    edad--;
  }
  return edad < 0 ? null : edad;
}

export function useMatricula() {
  const router = useRouter();
  const toast = useToast();
  const currentStep = ref(1);
  const modoSeleccionado = ref<"nuevo" | "existente" | null>(null);
  const existingStudent = ref<Estudiante | null>(null);
  const modo = computed(
    () =>
      modoSeleccionado.value || (existingStudent.value ? "existente" : "nuevo"),
  );
  const totalSteps = computed(() =>
    modoSeleccionado.value === "existente" ? 3 : 4,
  );
  const showCancelDialog = ref(false);

  function seleccionarModo(modo: "nuevo" | "existente") {
    modoSeleccionado.value = modo;
    currentStep.value = 1;
    if (modo === "existente") {
      existingStudent.value = null;
    }
  }

  function goBackToModeSelection() {
    modoSeleccionado.value = null;
    existingStudent.value = null;
    estudianteId.value = null;
    currentStep.value = 1;
  }

  const estudianteForm = reactive<EstudianteForm>({
    apellido: "",
    segundoApellido: "",
    nombre: "",
    ci: "",
    correo: "",
    telefono: "",
    genero: "MASCULINO",
    fechaNacimientoDate: null,
    departamentoNacimiento: "",
    lugarNacimientoCustom: "",
    imagen: null,
    imagenPreview: "",
  });

  const contactos = reactive<ContactoForm[]>([
    { nombreCompleto: "", relacion: "", telefono: "" },
  ]);

  const matriculaForm = reactive<MatriculaForm>({
    cursoId: "",
    paraleloId: "",
    tipoPago: "CONTADO",
  });

  const cursos = ref<CursoSelect[]>([]);
  const paralelos = ref<ParaleloSelect[]>([]);
  const loadingCursos = ref(false);
  const loadingParalelos = ref(false);

  const submitted = ref(false);
  const loading = ref(false);
  const checkingCi = ref(false);
  const fieldErrors = ref<Record<string, string>>({});
  const touchedFields = ref<Set<string>>(new Set());

  const estudianteId = ref<string | null>(null);
  const matriculaId = ref<string | null>(null);
  const matriculaResult = ref<any>(null);

  const selectedCurso = computed(() =>
    cursos.value.find((c) => c.id === matriculaForm.cursoId),
  );

  const selectedParalelo = computed(() =>
    paralelos.value.find((p) => p.id === matriculaForm.paraleloId),
  );

  const availableCursos = computed(() => {
    let filtered = cursos.value;
    if (existingStudent.value && existingStudent.value.matriculas) {
      // 1. Filter out courses where the student is already actively enrolled
      const enrolledCursoIds = new Set(
        existingStudent.value.matriculas
          .filter((m) => m.estado)
          .map((m) => {
            const id1 = m.paralelo?.cursoId;
            const id2 = (m.paralelo?.cursos as any)?.id;
            const id3 = (m as any).curso?.id;
            return id1 || id2 || id3;
          })
          .filter(Boolean),
      );

      filtered = filtered.filter((c) => !enrolledCursoIds.has(c.id));

      // 2. Filter out courses where ALL paralelos overlap with the student's active schedule
      const now = new Date();
      const activeMatriculas = existingStudent.value.matriculas.filter((m) => {
        if (!m.estado) return false;
        const curso = m.paralelo?.cursos as any;
        if (curso?.fechaFin) {
          const fin = new Date(curso.fechaFin);
          if (fin < now) return false;
        }
        return true;
      });

      const activeHorarios = activeMatriculas.flatMap(
        (m) => m.paralelo?.horarios || [],
      );

      if (activeHorarios.length > 0) {
        filtered = filtered.filter((c: any) => {
          if (!c.paralelos || c.paralelos.length === 0) return true; // Keep if we don't know paralelos

          const hasValidParalelo = c.paralelos.some((p: any) => {
            const horarios = p.horarios_curso || p.horarios || [];
            if (horarios.length === 0) return true;

            const hasConflict = horarios.some((h1: any) => {
              return activeHorarios.some((h2: any) => {
                if (h1.diaSemana === h2.diaSemana) {
                  return (
                    h1.horaInicio < h2.horaFin && h1.horaFin > h2.horaInicio
                  );
                }
                return false;
              });
            });

            return !hasConflict;
          });

          return hasValidParalelo;
        });
      }
    }
    return filtered;
  });

  const availableParalelos = computed(() => {
    let filtered = paralelos.value;
    if (existingStudent.value && existingStudent.value.matriculas) {
      const enrolledParaleloIds = new Set(
        existingStudent.value.matriculas
          .filter((m) => m.estado)
          .map((m) => m.paraleloId || m.paralelo?.id)
          .filter(Boolean),
      );

      filtered = filtered.filter((p) => !enrolledParaleloIds.has(p.id));

      const now = new Date();
      const activeMatriculas = existingStudent.value.matriculas.filter((m) => {
        if (!m.estado) return false;
        const curso = m.paralelo?.cursos as any;
        if (curso?.fechaFin) {
          const fin = new Date(curso.fechaFin);
          if (fin < now) return false;
        }
        return true;
      });

      const activeHorarios = activeMatriculas.flatMap(
        (m) => m.paralelo?.horarios || [],
      );

      if (activeHorarios.length > 0) {
        filtered = filtered.filter((p) => {
          if (!p.horarios || p.horarios.length === 0) return true;
          for (const h1 of p.horarios) {
            for (const h2 of activeHorarios) {
              if (h1.diaSemana === h2.diaSemana) {
                if (h1.horaInicio < h2.horaFin && h1.horaFin > h2.horaInicio) {
                  return false; // Conflict found, filter out this paralelo
                }
              }
            }
          }
          return true;
        });
      }
    }
    return filtered;
  });

  const cursoCosto = computed(() => {
    const costo = selectedCurso.value?.costo;
    return typeof costo === "number" ? costo : Number(costo) || 0;
  });

  const edadEstudiante = computed(() =>
    calcularEdad(estudianteForm.fechaNacimientoDate),
  );

  const lugarNacimiento = computed(() => {
    if (estudianteForm.departamentoNacimiento === "Otro") {
      return estudianteForm.lugarNacimientoCustom;
    }
    return estudianteForm.departamentoNacimiento;
  });

  const hasUnsavedData = computed(() => {
    if (
      estudianteForm.apellido ||
      estudianteForm.segundoApellido ||
      estudianteForm.nombre ||
      estudianteForm.ci ||
      estudianteForm.correo ||
      estudianteForm.telefono ||
      estudianteForm.fechaNacimientoDate ||
      estudianteForm.departamentoNacimiento ||
      estudianteForm.lugarNacimientoCustom ||
      estudianteForm.imagen
    ) {
      return true;
    }
    if (contactos.some((c) => c.nombreCompleto || c.relacion || c.telefono)) {
      return true;
    }
    if (matriculaForm.cursoId || matriculaForm.paraleloId) {
      return true;
    }
    return false;
  });

  const bypassGuard = ref(false);

  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (hasUnsavedData.value) {
      e.preventDefault();
      e.returnValue = "";
    }
  };

  const loadCursos = async () => {
    loadingCursos.value = true;
    try {
      let periodoId: string | undefined = undefined;
      try {
        const periodRes = await matriculaService.getPeriodoActual();
        if (periodRes.success && periodRes.data) {
          periodoId = periodRes.data.id;
        }
      } catch (e) {
        console.warn(
          "No se pudo obtener el periodo académico actual, cargando todos los cursos activos",
          e,
        );
      }
      const response = await matriculaService.getCursos({ periodoId });
      if (response.success) {
        cursos.value = response.data;
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar cursos",
        life: 3000,
      });
    } finally {
      loadingCursos.value = false;
    }
  };

  watch(
    () => estudianteForm.ci,
    () => {
      if (modoSeleccionado.value === "nuevo" && existingStudent.value) {
        existingStudent.value = null;
      }
    },
  );

  const loadParalelos = async (cursoId: string) => {
    loadingParalelos.value = true;
    try {
      const response = await matriculaService.getParalelosByCurso(cursoId);
      if (response.success) {
        paralelos.value = response.data;
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar paralelos",
        life: 3000,
      });
    } finally {
      loadingParalelos.value = false;
    }
  };

  watch(
    () => matriculaForm.cursoId,
    (newVal) => {
      matriculaForm.paraleloId = "";
      paralelos.value = [];
      if (newVal) loadParalelos(newVal);
    },
  );

  const addContacto = () => {
    contactos.push({ nombreCompleto: "", relacion: "", telefono: "" });
  };

  const removeContacto = (index: number) => {
    if (contactos.length > 1) {
      contactos.splice(index, 1);
    }
  };

  const touchField = (field: string) => {
    touchedFields.value.add(field);
  };

  const getError = (field: string): string => {
    return fieldErrors.value[field] || "";
  };

  const clearError = (field: string) => {
    delete fieldErrors.value[field];
  };

  const clearAllErrors = () => {
    fieldErrors.value = {};
  };

  const validateAge = (): string => {
    const edad = calcularEdad(estudianteForm.fechaNacimientoDate);
    if (!estudianteForm.fechaNacimientoDate)
      return "Fecha de nacimiento es obligatoria";
    if (edad === null) return "Fecha de nacimiento no puede ser futura";
    if (edad < MIN_AGE) {
      return `La edad mínima es ${MIN_AGE} años (edad actual: ${edad})`;
    }
    if (edad > 100) {
      return "Edad no válida";
    }
    return "";
  };

  const validatePhone = (): string => {
    const tel = estudianteForm.telefono;
    if (!tel) return "Teléfono es obligatorio";
    if (!/^\d{7,10}$/.test(tel)) {
      return "Teléfono debe tener 7-10 dígitos";
    }
    return "";
  };

  const validateEmail = (): string => {
    const email = estudianteForm.correo;
    if (!email) return "Correo electrónico es obligatorio";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Correo electrónico no válido";
    }
    return "";
  };

  const validateCi = (): string => {
    const ci = estudianteForm.ci;
    if (!ci) return "Cédula de Identidad es obligatoria";
    if (!/^\d{4,15}$/.test(ci)) {
      return "Cédula debe contener solo números (4-15 dígitos)";
    }
    return "";
  };

  const validateNombre = (): string => {
    const val = estudianteForm.nombre;
    if (!val) return "Nombres es obligatorio";
    if (val.length < 2) {
      return "El nombre debe tener al menos 2 caracteres";
    }
    return "";
  };

  const validateApellido = (field: "apellido" | "segundoApellido"): string => {
    const val = estudianteForm[field];
    if (!val)
      return field === "apellido"
        ? "Primer Apellido es obligatorio"
        : "Segundo Apellido es obligatorio";
    if (val.length < 2) {
      return "Debe tener al menos 2 caracteres";
    }
    return "";
  };

  const validateGenero = (): string => {
    if (!estudianteForm.genero) return "Género es obligatorio";
    return "";
  };

  const validateDepartamento = (): string => {
    if (!estudianteForm.departamentoNacimiento)
      return "Departamento de nacimiento es obligatorio";
    if (
      estudianteForm.departamentoNacimiento === "Otro" &&
      !estudianteForm.lugarNacimientoCustom
    ) {
      return "Ciudad/País de nacimiento es obligatorio";
    }
    return "";
  };

  const validateContactoTelefono = (index: number): string => {
    const tel = contactos[index].telefono;
    if (!tel) return "Teléfono es obligatorio";
    if (!/^\d{7,15}$/.test(tel)) {
      return "Teléfono debe tener 7-15 dígitos";
    }
    return "";
  };

  const validateContactoNombre = (index: number): string => {
    const nombre = contactos[index].nombreCompleto;
    if (!nombre) return "Nombre completo es obligatorio";
    if (nombre.length < 3) {
      return "Nombre debe tener al menos 3 caracteres";
    }
    return "";
  };

  const validateContactoRelacion = (index: number): string => {
    const relacion = contactos[index].relacion;
    if (!relacion) return "Relación es obligatoria";
    if (relacion.length < 2) {
      return "Relación debe tener al menos 2 caracteres";
    }
    return "";
  };

  const validateField = (field: string) => {
    touchField(field);
    let error = "";

    switch (field) {
      case "estudiante.fechaNacimientoDate":
        error = validateAge();
        break;
      case "estudiante.telefono":
        error = validatePhone();
        break;
      case "estudiante.correo":
        error = validateEmail();
        break;
      case "estudiante.ci":
        error = validateCi();
        break;
      case "estudiante.nombre":
        error = validateNombre();
        break;
      case "estudiante.apellido":
        error = validateApellido("apellido");
        break;
      case "estudiante.segundoApellido":
        error = validateApellido("segundoApellido");
        break;
      case "estudiante.genero":
        error = validateGenero();
        break;
      case "estudiante.departamentoNacimiento":
        error = validateDepartamento();
        break;
      case "estudiante.lugarNacimientoCustom":
        error = validateDepartamento();
        break;
    }

    if (error) {
      fieldErrors.value[field] = error;
    } else {
      delete fieldErrors.value[field];
    }
  };

  const validateContactoField = (index: number, field: string) => {
    const fullField = `contactos.${index}.${field}`;
    touchField(fullField);
    let error = "";

    switch (field) {
      case "telefono":
        error = validateContactoTelefono(index);
        break;
      case "nombreCompleto":
        error = validateContactoNombre(index);
        break;
      case "relacion":
        error = validateContactoRelacion(index);
        break;
    }

    if (error) {
      fieldErrors.value[fullField] = error;
    } else {
      delete fieldErrors.value[fullField];
    }
  };

  const checkCiUnique = async () => {
    const ci = estudianteForm.ci;
    if (!ci || ci.length < 4) return;

    checkingCi.value = true;
    try {
      const response = await matriculaService.checkCiExists(ci);
      if (response.exists && response.estudiante) {
        existingStudent.value = response.estudiante;
        delete fieldErrors.value["estudiante.ci"];
      } else {
        existingStudent.value = null;
        delete fieldErrors.value["estudiante.ci"];
      }
    } catch {
    } finally {
      checkingCi.value = false;
    }
  };

  const validateStep1 = (): boolean => {
    clearAllErrors();
    let hasError = false;

    const required: Array<{ field: string; check: () => string }> = [
      { field: "ci", check: validateCi },
      { field: "apellido", check: () => validateApellido("apellido") },
      {
        field: "segundoApellido",
        check: () => validateApellido("segundoApellido"),
      },
      { field: "nombre", check: validateNombre },
      { field: "correo", check: validateEmail },
      { field: "telefono", check: validatePhone },
      { field: "fechaNacimientoDate", check: validateAge },
      { field: "genero", check: validateGenero },
      { field: "departamentoNacimiento", check: validateDepartamento },
    ];

    for (const { field, check } of required) {
      const error = check();
      if (error) {
        fieldErrors.value[`estudiante.${field}`] = error;
        hasError = true;
      }
    }

    return !hasError;
  };

  const validateStep2 = (): boolean => {
    clearAllErrors();
    let hasError = false;

    contactos.forEach((_, i) => {
      const nameErr = validateContactoNombre(i);
      if (nameErr) {
        fieldErrors.value[`contactos.${i}.nombreCompleto`] = nameErr;
        hasError = true;
      }
      const relErr = validateContactoRelacion(i);
      if (relErr) {
        fieldErrors.value[`contactos.${i}.relacion`] = relErr;
        hasError = true;
      }
      const telErr = validateContactoTelefono(i);
      if (telErr) {
        fieldErrors.value[`contactos.${i}.telefono`] = telErr;
        hasError = true;
      }
    });

    return !hasError;
  };

  const validateStep3 = (): boolean => {
    clearAllErrors();
    let hasError = false;
    if (!matriculaForm.cursoId) {
      fieldErrors.value["cursoId"] = "Seleccione un curso";
      hasError = true;
    }
    if (!matriculaForm.paraleloId) {
      fieldErrors.value["paraleloId"] = "Seleccione un paralelo";
      hasError = true;
    }
    const selectedP = paralelos.value.find(
      (p) => p.id === matriculaForm.paraleloId,
    );
    if (
      selectedP &&
      selectedP.capacidadMaxima &&
      (selectedP.matriculasCount || 0) >= selectedP.capacidadMaxima
    ) {
      fieldErrors.value["paraleloId"] =
        "Este paralelo está lleno, seleccione otro";
      hasError = true;
    }
    return !hasError;
  };

  const confirmExistingStudent = () => {
    if (!existingStudent.value) return;
    const estudiante = existingStudent.value;
    estudianteForm.apellido = estudiante.apellido || "";
    estudianteForm.segundoApellido = estudiante.segundoApellido || "";
    estudianteForm.nombre = estudiante.nombre || "";
    estudianteForm.ci = estudiante.ci || "";
    estudianteForm.correo = estudiante.correo || "";
    estudianteForm.telefono = estudiante.telefono || "";
    estudianteForm.genero = estudiante.genero;
    estudianteForm.fechaNacimientoDate = estudiante.fechaNacimiento
      ? new Date(estudiante.fechaNacimiento)
      : null;
    estudianteForm.departamentoNacimiento = estudiante.lugarNacimiento || "";
    if (estudiante.contactos && estudiante.contactos.length > 0) {
      contactos.length = 0;
      estudiante.contactos.forEach((c) => {
        contactos.push({
          id: c.id,
          nombreCompleto: c.nombreCompleto,
          relacion: c.relacion,
          telefono: c.telefono,
        });
      });
    }
    estudianteId.value = estudiante.id;
    currentStep.value = 2;
  };

  const onStudentFound = (estudiante: Estudiante) => {
    existingStudent.value = estudiante;
  };

  const nextStep = () => {
    if (currentStep.value === 1 && modoSeleccionado.value === "existente") {
      if (!existingStudent.value) return;
      confirmExistingStudent();
      return;
    }
    if (currentStep.value === 1 && !validateStep1()) return;
    if (
      currentStep.value === 2 &&
      modoSeleccionado.value !== "existente" &&
      !validateStep2()
    )
      return;
    if (currentStep.value === totalSteps.value - 1 && !validateStep3()) return;

    if (currentStep.value < totalSteps.value) {
      currentStep.value++;
    }
  };

  const prevStep = () => {
    if (currentStep.value > 1) {
      currentStep.value--;
    }
  };

  const goToStep = (step: number) => {
    if (step <= currentStep.value || step <= getCompletedSteps() + 1) {
      currentStep.value = step;
    }
  };

  const getCompletedSteps = () => {
    let completed = 0;
    if (modoSeleccionado.value === "existente") {
      if (existingStudent.value) completed++;
      if (matriculaForm.cursoId && matriculaForm.paraleloId) completed++;
      return completed;
    }
    const req1 = [
      "ci",
      "apellido",
      "segundoApellido",
      "nombre",
      "telefono",
      "correo",
      "genero",
      "departamentoNacimiento",
    ];
    if (
      req1.every((f) => !!estudianteForm[f as keyof EstudianteForm]) &&
      estudianteForm.fechaNacimientoDate &&
      !validateAge()
    )
      completed++;
    if (contactos.some((c) => c.nombreCompleto && c.relacion && c.telefono))
      completed++;
    if (matriculaForm.cursoId && matriculaForm.paraleloId) completed++;
    return completed;
  };

  const parseServerErrors = (
    errors: Array<{ path: string | (string | number)[]; message: string }>,
  ) => {
    const mapped: Record<string, string> = {};
    for (const err of errors) {
      const path = Array.isArray(err.path) ? err.path.join(".") : err.path;

      if (path.startsWith("estudiante.")) {
        const field = path.replace("estudiante.", "");
        mapped[field] = err.message;
        mapped[path] = err.message;
      } else if (path.startsWith("contactos.")) {
        const parts = path.split(".");
        const index = parseInt(parts[1]);
        const field = parts[2];
        mapped[`contactos.${index}.${field}`] = err.message;
      } else {
        mapped[path] = err.message;
      }
    }
    return mapped;
  };

  const submitMatricula = async () => {
    loading.value = true;
    clearAllErrors();
    submitted.value = true;

    try {
      if (modoSeleccionado.value === "existente") {
        const payload: CreateMatriculaRequest = {
          estudianteId: estudianteId.value!,
          paraleloId: matriculaForm.paraleloId,
          tipoPago: matriculaForm.tipoPago,
        };
        const response = await matriculaService.createMatricula(payload);
        if (response.success) {
          matriculaResult.value = response.data;
          matriculaId.value = response.data.id;
          toast.add({
            severity: "success",
            summary: "Éxito",
            detail: "Matrícula registrada exitosamente",
            life: 5000,
          });
          bypassGuard.value = true;
          router.push("/estudiantes");
        }
      } else {
        const formData = new FormData();

        formData.append("ci", estudianteForm.ci);
        formData.append("apellido", estudianteForm.apellido);
        formData.append("segundoApellido", estudianteForm.segundoApellido);
        formData.append("nombre", estudianteForm.nombre);
        formData.append("correo", estudianteForm.correo);
        formData.append("telefono", estudianteForm.telefono);
        formData.append("genero", estudianteForm.genero);
        formData.append(
          "fechaNacimiento",
          estudianteForm.fechaNacimientoDate!.toISOString(),
        );
        formData.append("lugarNacimiento", lugarNacimiento.value);
        if (estudianteForm.imagen) {
          formData.append("imagen", estudianteForm.imagen);
        }

        formData.append(
          "contactos",
          JSON.stringify(
            contactos.map((c) => ({
              nombreCompleto: c.nombreCompleto,
              relacion: c.relacion,
              telefono: c.telefono,
            })),
          ),
        );
        formData.append("paraleloId", matriculaForm.paraleloId);
        formData.append("tipoPago", matriculaForm.tipoPago);
        const response =
          await matriculaService.createMatriculaWithFile(formData);
        if (response.success) {
          matriculaResult.value = response.data;
          matriculaId.value = response.data.id;
          toast.add({
            severity: "success",
            summary: "Éxito",
            detail: "Matrícula registrada exitosamente",
            life: 5000,
          });
          bypassGuard.value = true;
          router.push("/estudiantes");
        }
      }
    } catch (error: any) {
      let errorDetail =
        error.response?.data?.message || "Error al registrar matrícula";
      if (
        error.response?.data?.errors &&
        Array.isArray(error.response.data.errors)
      ) {
        fieldErrors.value = parseServerErrors(error.response.data.errors);
        const errMsgs = error.response.data.errors
          .map((e: any) => `${e.path}: ${e.message}`)
          .join(", ");
        if (errMsgs) {
          errorDetail = `Error de validación: ${errMsgs}`;
        }
      }

      toast.add({
        severity: "error",
        summary: "Error",
        detail: errorDetail,
        life: 7000,
      });
    } finally {
      loading.value = false;
    }
  };

  const resetForm = () => {
    Object.assign(estudianteForm, {
      apellido: "",
      segundoApellido: "",
      nombre: "",
      ci: "",
      correo: "",
      telefono: "",
      genero: "MASCULINO",
      fechaNacimientoDate: null,
      departamentoNacimiento: "",
      lugarNacimientoCustom: "",
      imagen: null,
      imagenPreview: "",
    });
    contactos.length = 0;
    contactos.push({ nombreCompleto: "", relacion: "", telefono: "" });
    Object.assign(matriculaForm, {
      cursoId: "",
      paraleloId: "",
      tipoPago: "CONTADO",
    });
    modoSeleccionado.value = null;
    existingStudent.value = null;
    estudianteId.value = null;
    matriculaId.value = null;
    matriculaResult.value = null;
    currentStep.value = 1;
    submitted.value = false;
    clearAllErrors();
    touchedFields.value.clear();
    cursos.value = [];
    paralelos.value = [];
  };

  onMounted(() => {
    loadCursos();
    window.addEventListener("beforeunload", handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  });

  return {
    currentStep,
    totalSteps,
    modo,
    modoSeleccionado,
    existingStudent,
    seleccionarModo,
    goBackToModeSelection,
    onStudentFound,
    estudianteForm,
    contactos,
    matriculaForm,
    cursos,
    availableCursos,
    paralelos,
    availableParalelos,
    loadingCursos,
    loadingParalelos,
    submitted,
    loading,
    checkingCi,
    fieldErrors,
    touchedFields,
    estudianteId,
    matriculaId,
    matriculaResult,
    selectedCurso,
    selectedParalelo,
    cursoCosto,
    edadEstudiante,
    lugarNacimiento,
    hasUnsavedData,
    showCancelDialog,
    bypassGuard,
    loadCursos,
    loadParalelos,
    addContacto,
    removeContacto,
    getError,
    clearError,
    clearAllErrors,
    touchField,
    validateField,
    validateContactoField,
    checkCiUnique,
    confirmExistingStudent,
    validateAge,
    validatePhone,
    validateEmail,
    nextStep,
    prevStep,
    goToStep,
    getCompletedSteps,
    submitMatricula,
    resetForm,
  };
}
