const requiredEnv = ["VITE_API_BASE_URL"] as const;

requiredEnv.forEach((key) => {
  if (!import.meta.env[key]) {
    throw new Error(`Falta la variable de entorno obligatoria: ${key}`);
  }
});

export const env = {
  appName: import.meta.env.VITE_APP_NAME,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
};
