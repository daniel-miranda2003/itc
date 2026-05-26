import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const docente = await prisma.docentes.findUnique({
    where: { correo: "juancarlos@itc.edu.bo" },
  });
  if (!docente) {
    console.log("Docente not found");
  } else {
    console.log("ID:", docente.id);
    console.log("Correo:", docente.correo);
    console.log("Nombre:", docente.nombre, docente.apellido);
    console.log("Estado:", docente.estado);
    console.log("Contrasena (hashed):", docente.contrasena);
  }
  await prisma.$disconnect();
}

main().catch(console.error);
