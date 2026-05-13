import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: 'postgresql://daniel:d4n13l161690@localhost:5432/itc?schema=public' });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

try {
  const result = await prisma.cursos.findMany({
    where: { eliminadoEn: null },
    skip: 0,
    take: 10,
    orderBy: { creadoEn: 'desc' },
    include: {
      modalidades: { select: { id: true, nombre: true } },
      programas: { select: { id: true, nombre: true } },
      periodos_academicos: { select: { id: true, nombre: true } },
      paralelos: {
        include: {
          docentes: { select: { id: true, nombre: true, apellido: true } },
          horarios_curso: {
            include: {
              aulas: {
                select: { id: true, codigo: true, nombre: true, capacidad: true },
              },
            },
            orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
          },
        },
        orderBy: { codigo: 'asc' },
      },
      politicas_calificacion: true,
    },
  });
  console.log('OK:', result.length, 'cursos encontrados');
} catch (e) {
  console.error('Error:', e.message);
}

await prisma.$disconnect();
await pool.end();
