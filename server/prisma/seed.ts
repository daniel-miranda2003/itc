import { db as prisma } from "../src/config/db";
import bcrypt from "bcryptjs";
import { env } from "../src/config/env";

async function main() {
  const adminRol = await prisma.roles.upsert({
    where: { nombre: "ADMINISTRADOR" },
    update: {
      actualizadoEn: new Date(),
    },
    create: {
      nombre: "ADMINISTRADOR",
      actualizadoEn: new Date(),
    },
  });

  const gerenteRol = await prisma.roles.upsert({
    where: { nombre: "GERENTE" },
    update: {
      actualizadoEn: new Date(),
    },
    create: {
      nombre: "GERENTE",
      actualizadoEn: new Date(),
    },
  });

  const saltRounds = env.BCRYPT_SALT_ROUNDS;
  const hashAdmin = await bcrypt.hash("admin123", saltRounds);
  const hashGerente = await bcrypt.hash("gerente123", saltRounds);

  await prisma.usuarios.upsert({
    where: { correo: "admin@itc.edu.bo" },
    update: {
      contrasena: hashAdmin,
      rolId: adminRol.id,
      actualizadoEn: new Date(),
    },
    create: {
      correo: "admin@itc.edu.bo",
      contrasena: hashAdmin,
      rolId: adminRol.id,
      actualizadoEn: new Date(),
    },
  });

  await prisma.usuarios.upsert({
    where: { correo: "gerente@itc.edu.bo" },
    update: {
      contrasena: hashGerente,
      rolId: gerenteRol.id,
      actualizadoEn: new Date(),
    },
    create: {
      correo: "gerente@itc.edu.bo",
      contrasena: hashGerente,
      rolId: gerenteRol.id,
      actualizadoEn: new Date(),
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
