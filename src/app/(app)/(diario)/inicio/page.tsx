import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { addHydration } from "@/features/hydration/actions";

import { ACCOUNT_TIMEZONE, calendarDateKey, dayRangeIso, formatDateTimeLabel } from "@/lib/datetime";
import { nextApplicationIso } from "@/lib/next-dose";
import { remainingWords } from "@/lib/next-dose-interval";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Início",
};

const quickWater = [250, 500];

const quickTile =
  "flex min-h-[4.75rem] flex-col justify-center rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/55";

function frequencyOf(value: { frequency: string | null } | { frequency: string | null }[] | null) {
  if (!value) return "";
  return Array.isArray(value) ? value[0]?.frequency ?? "" : value.frequency ?? "";
}

function applicationDose(row: { dosage: string | null; dosage_unit: string | null }) {
  const text = [row.dosage, row.dosage_unit].filter(Boolean).join(" ");
  return text || "Sem dose anotada";
}

function asNumber(value: number | string | null | undefined) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function decimal(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value);
}

function todayLabel(timeZone: string) {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date());
  return text.charAt(0).toUpperCase() + text.slice(1);
}

async function InicioContent() {
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, goal_weight_kg, initial_weight_kg, hydration_goal_ml")
    .eq("id", userId)
    .maybeSingle();
  const timeZone = ACCOUNT_TIMEZONE;
  const today = dayRangeIso(calendarDateKey(new Date(), timeZone), timeZone);
  let waterQuery = supabase.from("hydration_records").select("amount_ml");
  if (today) waterQuery = waterQuery.gte("recorded_at", today.start).lt("recorded_at", today.end);
  let mealQuery = supabase.from("food_records").select("id", { count: "exact", head: true });
  if (today) mealQuery = mealQuery.gte("recorded_at", today.start).lt("recorded_at", today.end);

  const [{ data: weight }, { count: meals }, { count: medications }, { data: water }, { count: symptoms }, { data: reminder }, { data: lastApplication }] =
    await Promise.all([
      supabase
        .from("weight_records")
        .select("weight_kg, recorded_at")
        .order("recorded_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      mealQuery,
      supabase.from("medications").select("id", { count: "exact", head: true }),
      waterQuery,
      supabase.from("symptom_records").select("id", { count: "exact", head: true }),
      supabase
        .from("reminders")
        .select("title, scheduled_at")
        .eq("enabled", true)
        .order("scheduled_at", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("applications")
        .select("medication_id, dosage, dosage_unit, applied_at, medications(frequency)")
        .order("applied_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const waterMl = (water ?? []).reduce((sum, row) => sum + row.amount_ml, 0);
  const waterGoal = profile?.hydration_goal_ml ?? 2000;
  const waterPercent = waterGoal > 0 ? Math.min(100, Math.round((waterMl / waterGoal) * 100)) : 0;

  const name = profile?.full_name?.trim() || null;
  const current = asNumber(weight?.weight_kg);
  const goal = asNumber(profile?.goal_weight_kg);
  const initial = asNumber(profile?.initial_weight_kg);
  const journey =
    current != null && goal != null && initial != null && initial !== goal
      ? Math.max(0, Math.min(100, Math.round(((initial - current) / (initial - goal)) * 100)))
      : null;

  const now = new Date();
  const nextIso = lastApplication
    ? nextApplicationIso(lastApplication.applied_at, frequencyOf(lastApplication.medications), timeZone)
    : null;
  const remainingMs = nextIso ? new Date(nextIso).getTime() - now.getTime() : null;
  const doseHeadline =
    remainingMs == null
      ? lastApplication
        ? "Sem contagem"
        : medications
          ? "Nenhuma aplicação"
          : "Nenhum medicamento"
      : remainingMs >= 0
        ? `em ${remainingWords(remainingMs)}`
        : `passou há ${remainingWords(-remainingMs)}`;
  const doseDetail = lastApplication
    ? nextIso
      ? `Pela frequência anotada, cai em ${formatDateTimeLabel(nextIso, timeZone)}.`
      : "A frequência anotada não define um intervalo, então não há contagem."
    : medications
      ? `${medications} ${medications === 1 ? "medicamento cadastrado" : "medicamentos cadastrados"}, sem aplicação anotada.`
      : "Cadastre um medicamento para acompanhar as aplicações.";

  const quickLinks = [
    {
      href: lastApplication ? `/tratamento?aplicar=${lastApplication.medication_id}` : "/tratamento",
      title: "Aplicação",
      text: "Dose e local",
    },
    { href: "/alimentacao", title: "Refeição", text: "Descrição ou foto" },
    { href: "/peso", title: "Peso", text: "Medida do dia" },
    { href: "/sintomas", title: "Sintoma", text: "Intensidade 1 a 5" },
  ];

  const followRows = [
    {
      href: "/alimentacao" as const,
      title: "Alimentação",
      text: `${meals ?? 0} ${meals === 1 ? "refeição hoje" : "refeições hoje"}`,
    },
    {
      href: "/sintomas" as const,
      title: "Sintomas",
      text: `${symptoms ?? 0} ${symptoms === 1 ? "anotação" : "anotações"}`,
    },
    {
      href: "/medidas" as const,
      title: "Medidas",
      text: "Cintura, quadril e outras",
    },
    {
      href: "/fotos" as const,
      title: "Fotos",
      text: "Fotos de progresso",
    },
    {
      href: "/cardapio" as const,
      title: "Cardápio",
      text: "Metas e refeições cadastradas",
    },
    {
      href: "/lembretes" as const,
      title: "Lembretes",
      text: reminder ? `${reminder.title} · ${formatDateTimeLabel(reminder.scheduled_at, timeZone)}` : "Nenhum lembrete ativo",
    },
    {
      href: "/relatorios" as const,
      title: "Relatório",
      text: "O período, só com o que está anotado",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={todayLabel(timeZone)}
        title={name ? `Olá, ${name}` : "Início"}
        description="Comece pela dose e pelo que você come hoje. O resto fica em Acompanhar."
      />

      <section aria-labelledby="hoje" className="enter [animation-delay:60ms]">
        <h2 id="hoje" className="sr-only">
          Hoje
        </h2>
        <div className="surface grid divide-y divide-border rounded-2xl lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <article className="flex flex-col p-6 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm text-muted-foreground">Próxima aplicação</h3>
              <Link href="/tratamento" className="text-link text-sm">
                Tratamento
              </Link>
            </div>
            <p className="mt-3 font-heading text-[2.375rem] leading-none tracking-tight">{doseHeadline}</p>
            <p className="mt-3 text-sm text-muted-foreground">{doseDetail}</p>
            {lastApplication ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Última: {formatDateTimeLabel(lastApplication.applied_at, timeZone)} · {applicationDose(lastApplication)}
              </p>
            ) : null}
            <div className="mt-auto pt-5">
              <Button asChild className="w-full sm:w-auto">
                {lastApplication ? (
                  <Link href={`/tratamento?aplicar=${lastApplication.medication_id}`}>Anotar aplicação</Link>
                ) : (
                  <Link href="/tratamento">{medications ? "Ver medicamentos" : "Cadastrar medicamento"}</Link>
                )}
              </Button>
            </div>
          </article>

          <article className="flex flex-col p-6 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm text-muted-foreground">Água hoje</h3>
              <Link href="/hidratacao" className="text-link text-sm">
                Detalhes
              </Link>
            </div>
            <p className="mt-3 font-heading text-[2.375rem] leading-none tracking-tight">
              {waterMl}
              <span className="ml-1 text-lg text-muted-foreground">/ {waterGoal} ml</span>
            </p>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Água anotada hoje em relação à meta"
              aria-valuemin={0}
              aria-valuemax={waterGoal}
              aria-valuenow={Math.min(waterMl, waterGoal)}
              aria-valuetext={`${waterMl} de ${waterGoal} ml hoje`}
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${waterPercent}%` }} />
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
              {quickWater.map((amount) => (
                <form key={amount} action={addHydration}>
                  <input type="hidden" name="amount_ml" value={amount} />
                  <input type="hidden" name="lista" value="inicio" />
                  <Button type="submit" variant="outline" className="w-full">
                    + {amount} ml
                  </Button>
                </form>
              ))}
            </div>
          </article>

          <article className="flex flex-col p-6 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm text-muted-foreground">Último peso</h3>
              <Link href="/peso" className="text-link text-sm">
                Peso
              </Link>
            </div>
            <p className="mt-3 font-heading text-[2.375rem] leading-none tracking-tight">
              {current != null ? (
                <>
                  {decimal(current)}
                  <span className="ml-1 text-lg text-muted-foreground">kg</span>
                </>
              ) : (
                "Nenhum peso"
              )}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {goal != null ? `Meta de ${decimal(goal)} kg` : "Sem meta no perfil"}
              {journey != null ? ` · ${journey}% do caminho` : ""}
            </p>
            {journey != null ? (
              <span aria-hidden="true" className="mt-4 block h-1.5 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${journey}%` }} />
              </span>
            ) : null}
          </article>
        </div>
      </section>

      <div className="enter mt-12 grid gap-12 [animation-delay:120ms] lg:mt-14 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="anotar">
          <h2 id="anotar" className="section-title">
            Anotar agora
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {quickLinks.map((item) => (
              <Link key={item.title} href={item.href} className={quickTile}>
                {item.title}
                <span className="mt-1 text-xs font-normal text-muted-foreground">{item.text}</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="acompanhar">
          <h2 id="acompanhar" className="section-title">
            Acompanhar
          </h2>
          <ul className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
            {followRows.map((item) => (
              <li key={item.href} className="border-b border-border last:border-b-0">
                <Link
                  href={item.href}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-sm outline-none transition-colors duration-150 hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-ring/55 focus-visible:ring-inset"
                >
                  <span className="min-w-0">
                    <span className="font-medium">{item.title}</span>
                    <span className="text-muted-foreground"> · {item.text}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default function InicioPage() {
  return (
    <Suspense fallback={<InicioSkeleton />}>
      <InicioContent />
    </Suspense>
  );
}

function InicioSkeleton() {
  return (
    <div role="status" aria-label="Carregando o início">
      <div className="mb-10 h-24 max-w-md animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="surface h-56 rounded-2xl sm:col-span-2 lg:col-span-3" />
        <div className="surface h-44 rounded-2xl" />
        <div className="surface h-44 rounded-2xl lg:col-span-2" />
      </div>
    </div>
  );
}
