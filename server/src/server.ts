import app from "@/app";
import { env } from "@/config/env";
import { iniciarConsumidor } from "@/modules/predicciones/prediccion.consumer";

const startServer = async () => {
  try {
    app.listen(env.PORT, () => {
      console.log(`Servidor corriendo en el puerto ${env.PORT}`);
    });

    await iniciarConsumidor();
  } catch (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
