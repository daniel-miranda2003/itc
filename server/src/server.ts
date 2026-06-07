import app from "@/app";
import { env } from "@/config/env";


const startServer = async () => {
  try {
    console.log("[DEBUG] Server starting with updated feriado validation code...");
    app.listen(env.PORT, () => {
      console.log(`Servidor corriendo en el puerto ${env.PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
