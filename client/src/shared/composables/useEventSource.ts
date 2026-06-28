import { ref, onUnmounted } from "vue";

export interface SSEMessage {
  type: string;
  [key: string]: unknown;
}

export function useEventSource(
  url: string,
  onMessage?: (msg: SSEMessage) => void,
) {
  const conectado = ref(false);
  const error = ref<string | null>(null);
  let eventSource: EventSource | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let manualClose = false;

  function conectar() {
    manualClose = false;
    if (eventSource) {
      eventSource.close();
    }

    eventSource = new EventSource(url, { withCredentials: true });

    eventSource.onopen = () => {
      conectado.value = true;
      error.value = null;
    };

    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as SSEMessage;
        onMessage?.(data);
      } catch {
        // ignore parse errors
      }
    };

    eventSource.onerror = () => {
      conectado.value = false;
      error.value = "Error de conexión SSE";
      if (!manualClose) {
        reconectar();
      }
    };
  }

  function reconectar() {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(() => {
      conectar();
    }, 10000);
  }

  function desconectar() {
    manualClose = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    conectado.value = false;
  }

  onUnmounted(() => {
    desconectar();
  });

  return {
    conectado,
    error,
    conectar,
    desconectar,
  };
}
