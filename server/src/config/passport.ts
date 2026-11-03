import passport from "passport";
import { Strategy as JwtStrategy, StrategyOptions } from "passport-jwt";
import { env } from "@/config/env";
import { db } from "@/config/db";
import { Request } from "express";

const cookieExtractor = (req: Request) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies.jwt;
  }
  return token;
};

const opts: StrategyOptions = {
  jwtFromRequest: cookieExtractor,
  secretOrKey: env.JWT_SECRET,
  algorithms: ["HS256"],
  ignoreExpiration: false,
};

passport.use(
  new JwtStrategy(opts, async (jwtPayload, done) => {
    try {
      if (jwtPayload.sid) {
        const sesion = await db.sesiones_login.findUnique({
          where: { id: jwtPayload.sid },
          select: { finalizadaEn: true },
        });
        if (!sesion || sesion.finalizadaEn) {
          return done(null, false);
        }
      }

      if (jwtPayload.tipo === "docente") {
        const docente = await db.docentes.findUnique({
          where: { id: jwtPayload.id },
        });
        if (docente && docente.estado) {
          return done(null, {
            ...docente,
            tipo: "docente",
            rol: { nombre: "DOCENTE" },
          } as any);
        }
        return done(null, false);
      }

      const user = await db.usuarios.findUnique({
        where: { id: jwtPayload.id },
        include: {
          roles: {
            include: {
              permisos: {
                where: { estado: true },
                select: {
                  nombre: true,
                  modulo: true,
                },
              },
            },
          },
        },
      });
      if (user && user.estado && user.roles?.estado) {
        return done(null, { ...user, tipo: "usuario" } as any);
      }
      return done(null, false);
    } catch (error) {
      return done(error, false);
    }
  }),
);

export default passport;
