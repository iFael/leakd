const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relativeTime = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

/** Quando foi a última verificação, em palavras: "há 2 minutos", "ontem", "nunca verificado". */
export function describeLastCheck(checkedAt: Date | null, now: Date): string {
  if (checkedAt === null) {
    return "nunca verificado";
  }
  const elapsed = Math.max(0, now.getTime() - checkedAt.getTime());
  if (elapsed < MINUTE) {
    return "agora mesmo";
  }
  if (elapsed < HOUR) {
    return relativeTime.format(-Math.floor(elapsed / MINUTE), "minute");
  }
  if (elapsed < DAY) {
    return relativeTime.format(-Math.floor(elapsed / HOUR), "hour");
  }
  return relativeTime.format(-Math.floor(elapsed / DAY), "day");
}
