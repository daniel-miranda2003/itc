import amqp from "amqplib";
import { env } from "@/config/env";
import {
  MensajePrediccionSchema,
  type PrediccionResultado,
} from "@/modules/predicciones/prediccion.schema";
import { guardarPredicciones } from "@/modules/predicciones/prediccion.repository";

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;

const QUEUE = env.RABBITMQ_QUEUE;

const procesarMensaje = async (msg: amqp.ConsumeMessage | null) => {
  if (!msg) return;
  try {
    const raw = JSON.parse(msg.content.toString());
    const parsed = MensajePrediccionSchema.parse(raw);
    if (parsed.tipo === "resultado") {
      await guardarPredicciones(parsed as PrediccionResultado);
      console.log(
        `[RabbitMQ] Predicciones guardadas (modelo: ${parsed.modeloVersion})`,
      );
    } else {
      console.log(`[RabbitMQ] Evento ignorado: ${parsed.tipo}`);
    }
    channel?.ack(msg);
  } catch (error) {
    console.error("[RabbitMQ] Error procesando mensaje:", error);
    channel?.nack(msg, false, false);
  }
};

export const iniciarConsumidor = async () => {
  try {
    connection = await amqp.connect(env.RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });
    await channel.prefetch(1);
    await channel.consume(QUEUE, procesarMensaje, { noAck: false });
    connection.on("close", () => {
      console.warn("[RabbitMQ] Conexión cerrada, reconectando en 5s...");
      setTimeout(iniciarConsumidor, 5000);
    });
    connection.on("error", (err) => {
      console.error("[RabbitMQ] Error de conexión:", err);
    });
  } catch (error) {
    console.error("[RabbitMQ] Error al conectar:", error);
    console.log("[RabbitMQ] Reintentando en 5s...");
    setTimeout(iniciarConsumidor, 5000);
  }
};
