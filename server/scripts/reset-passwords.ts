import "dotenv/config";
import bcrypt from "bcrypt";
import pg from "pg";

const { Pool } = pg;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL no definida");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: url });
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10);
  const hashed = await bcrypt.hash("itc123*", saltRounds);

  const docentes = await pool.query(
    'UPDATE docentes SET contrasena = $1 WHERE estado = true',
    [hashed]
  );
  console.log(`Docentes actualizados: ${docentes.rowCount}`);

  const usuarios = await pool.query(
    'UPDATE usuarios SET contrasena = $1 WHERE estado = true',
    [hashed]
  );
  console.log(`Usuarios actualizados: ${usuarios.rowCount}`);

  console.log('Todas las contraseñas se cambiaron a "itc123*"');
  await pool.end();
}

main().catch(console.error);
