import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import "dayjs/locale/es";
import { env } from "@/config/env";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("es");

export const TIMEZONE = env.TIMEZONE;

export const getNow = () => dayjs().tz(TIMEZONE);
export const formatDate = (
  date: Date | string,
  format = "DD/MM/YYYY HH:mm:ss",
) => dayjs(date).tz(TIMEZONE).format(format);

export default dayjs;
