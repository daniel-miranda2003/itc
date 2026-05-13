import { createApp } from "vue";
import { createPinia } from "pinia";
import PrimeVue from "primevue/config";
import Aura from "@primeuix/themes/aura";
import { definePreset } from "@primeuix/themes";
import ToastService from "primevue/toastservice";
import App from "@/App.vue";
import router from "@/core/router";
import "@/style.css";

const NavyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "#f0f4f8",
      100: "#d9e2ec",
      200: "#bcccdc",
      300: "#9fb3c8",
      400: "#829ab1",
      500: "#627d98",
      600: "#486581",
      700: "#334e68",
      800: "#243b53",
      900: "#102a43",
      950: "#0b1b2c",
    },
  },
});

const app = createApp(App);
const pinia = createPinia();

app.use(pinia)
  .use(router)
  .use(ToastService)
  .use(PrimeVue, {
    ripple: true,
    theme: {
      preset: NavyPreset,
      options: {
        darkModeSelector: ".dark",
      },
    },
  })
  .mount("#app");
