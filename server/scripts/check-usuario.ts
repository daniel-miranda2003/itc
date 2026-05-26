import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.usuarios.findUnique({
    where: { correo: "juancarlos@itc.edu.bo" },
  });
  if (!user) {
    console.log("No usuario found with that email");
  } else {
    console.log("USUARIO FOUND!");
    console.log("ID:", user.id);
    console.log("nombreUsuario:", user.nombreUsuario);
    console.log("estado:", user.estado);
    console.log("contrasena (first 30):", user.contrasena?.substring(0, 30));
    console.log("rolId:", user.rolId);
  }
  await prisma.$disconnect();
}

main().catch(console.error);
