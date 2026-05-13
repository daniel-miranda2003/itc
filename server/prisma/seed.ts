import { db as prisma } from "../src/config/db";
import bcrypt from "bcryptjs";
import { env } from "../src/config/env";

async function main() {
  const adminRol = await prisma.rol.upsert({
    where: { nombre: "ADMINISTRADOR" },
    update: {},
    create: { nombre: "ADMINISTRADOR" },
  });

  const gerenteRol = await prisma.rol.upsert({
    where: { nombre: "GERENTE" },
    update: {},
    create: { nombre: "GERENTE" },
  });

  const saltRounds = env.BCRYPT_SALT_ROUNDS;
  const hashAdmin = await bcrypt.hash("admin123", saltRounds);
  const hashGerente = await bcrypt.hash("gerente123", saltRounds);

  await prisma.usuario.upsert({
    where: { correo: "admin@itc.edu.bo" },
    update: { contrasena: hashAdmin, rolId: adminRol.id },
    create: {
      correo: "admin@itc.edu.bo",
      contrasena: hashAdmin,
      rolId: adminRol.id,
    },
  });

  await prisma.usuario.upsert({
    where: { correo: "gerente@itc.edu.bo" },
    update: { contrasena: hashGerente, rolId: gerenteRol.id },
    create: {
      correo: "gerente@itc.edu.bo",
      contrasena: hashGerente,
      rolId: gerenteRol.id,
    },
  });

  console.log("Seed completado: roles y usuarios creados.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
