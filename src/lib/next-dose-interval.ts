export function frequencyInterval(frequency: string): { days: number } | { months: number } | null {
  const value = frequency.trim().toLocaleLowerCase("pt-BR");
  if (value === "diária" || value === "diaria") return { days: 1 };
  if (value === "semanal") return { days: 7 };
  if (value === "a cada duas semanas" || value === "quinzenal") return { days: 14 };
  if (value === "mensal") return { months: 1 };
  return null;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function shiftLocalDateTime(local: string, frequency: string) {
  const interval = frequencyInterval(frequency);
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!interval || !match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const shifted =
    "months" in interval
      ? new Date(Date.UTC(year, month - 1 + interval.months, day))
      : new Date(Date.UTC(year, month - 1, day + interval.days));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${match[4]}:${match[5]}`;
}

export function remainingWords(ms: number) {
  const totalMinutes = Math.max(1, Math.round(ms / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const parts = [
    days ? (days === 1 ? "1 dia" : `${days} dias`) : "",
    hours ? (hours === 1 ? "1 hora" : `${hours} horas`) : "",
    !days && minutes ? (minutes === 1 ? "1 minuto" : `${minutes} minutos`) : "",
  ].filter(Boolean);
  return parts.join(" e ") || "menos de um minuto";
}
