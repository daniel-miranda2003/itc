import passport from "passport";
import { Strategy as JwtStrategy, } from "passport-jwt";
import { env } from "../config/env";
import { db } from "../config/db";
const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies.jwt;
    }
    return token;
};
const opts = {
    jwtFromRequest: cookieExtractor,
    secretOrKey: env.JWT_SECRET,
};
passport.use(new JwtStrategy(opts, async (jwtPayload, done) => {
    try {
        if (jwtPayload.tipo === "docente") {
            const docente = await db.docentes.findUnique({
                where: { id: jwtPayload.id },
            });
            if (docente) {
                return done(null, { ...docente, tipo: "docente" });
            }
            return done(null, false);
        }
        const user = await db.usuarios.findUnique({
            where: { id: jwtPayload.id },
            include: {
                roles: {
                    include: {
                        permisos: {
                            select: {
                                nombre: true,
                                modulo: true
                            }
                        }
                    }
                }
            },
        });
        if (user) {
            return done(null, { ...user, tipo: "usuario" });
        }
        return done(null, false);
    }
    catch (error) {
        return done(error, false);
    }
}));
export default passport;
