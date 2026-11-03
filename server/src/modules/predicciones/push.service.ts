import { env } from "@/config/env";
import admin from "firebase-admin";

let initialized = false;

const initFirebase = () => {
  if (initialized) return;
  const raw = env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    console.warn("[PushService] FIREBASE_SERVICE_ACCOUNT no configurado");
    return;
  }
  try {
    const serviceAccount = JSON.parse(raw);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    initialized = true;
    console.log("[PushService] Firebase Admin inicializado");
  } catch (err) {
    console.error("[PushService] Error al inicializar Firebase:", err);
  }
};

export const enviarAlerta = async (
  token: string,
  titulo: string,
  cuerpo: string,
  datos?: Record<string, string>,
): Promise<boolean> => {
  initFirebase();
  if (!initialized) return false;

  try {
    await admin.messaging().send({
      token,
      notification: { title: titulo, body: cuerpo },
      data: datos ?? {},
      android: { priority: "high" },
      apns: { payload: { aps: { sound: "default" } } },
    });
    return true;
  } catch (err: unknown) {
    const code = typeof err === "object" && err !== null && "code" in err
      ? err.code
      : undefined;
    if (code === "messaging/registration-token-not-registered") {
      console.warn("[PushService] Token FCM no registrado, omitiendo");
    } else {
      console.error("[PushService] Error al enviar push:", err);
    }
    return false;
  }
};
