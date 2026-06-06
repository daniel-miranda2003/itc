import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import relativeTime from "dayjs/plugin/relativeTime";
import duration from "dayjs/plugin/duration";
import "dayjs/locale/es";
import { env } from "../config/env";
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(duration);
dayjs.locale("es");
const TZ = env.TIMEZONE;
export function tiempoRelativo(fecha) {
    if (!fecha)
        return "—";
    return dayjs(fecha).tz(TZ).fromNow();
}
export function duracionFormateada(inicio, fin) {
    const d1 = dayjs(inicio).tz(TZ);
    const d2 = fin ? dayjs(fin).tz(TZ) : dayjs().tz(TZ);
    const diff = d2.diff(d1);
    const dur = dayjs.duration(diff);
    const h = Math.floor(dur.asHours());
    const m = dur.minutes();
    if (h > 0)
        return `${h}h ${m}m`;
    return `${m}m`;
}
