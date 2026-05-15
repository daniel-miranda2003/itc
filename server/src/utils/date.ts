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

export const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "—";
  return dayjs(date).tz(TIMEZONE).locale("es").format("DD [de] MMMM [de] YYYY");
};

export const formatDateTime = (
  date: Date | string | null | undefined,
): string => {
  if (!date) return "—";
  return dayjs(date)
    .tz(TIMEZONE)
    .locale("es")
    .format("DD [de] MMMM [de] YYYY, HH:mm");
};

export default dayjs;
