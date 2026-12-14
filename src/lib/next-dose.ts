import { dateTimeLocalToIso, formatDateTimeLabel, formatDateTimeLocal } from "@/lib/datetime";
import { remainingWords, shiftLocalDateTime } from "@/lib/next-dose-interval";

export function nextApplicationIso(appliedAt: string, frequency: string, timeZone: string) {
  const shifted = shiftLocalDateTime(formatDateTimeLocal(appliedAt, timeZone), frequency);
  if (!shifted) return null;
  return dateTimeLocalToIso(shifted, timeZone);
}

export function countdownSentence(appliedAt: string, frequency: string, timeZone: string, now: Date) {
  const next = nextApplicationIso(appliedAt, frequency, timeZone);
  if (!next) return "A frequência anotada não define um intervalo, então não há contagem.";
  const ms = new Date(next).getTime() - now.getTime();
  const when = formatDateTimeLabel(next, timeZone);
  const span = remainingWords(Math.abs(ms));
  if (ms >= 0) return `Pela frequência anotada, a próxima cai em ${when}. Faltam ${span}.`;
  return `Pela frequência anotada, o intervalo caiu em ${when}. Passou há ${span}.`;
}
