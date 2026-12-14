import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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

const tileLink =
  "glass group flex min-h-36 flex-col rounded-2xl p-5 outline-none transition-[transform,box-shadow] duration-300 ease-(--ease-glass) hover:-translate-y-0.5 hover:shadow-[var(--glass-inset),var(--glass-drop-float)] focus-visible:ring-3 focus-visible:ring-ring/55 motion-reduce:hover:translate-y-0";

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

  const followTiles = [
    {
      href: "/cardapio" as const,
      title: "Cardápio",
      text: "Metas e refeições que você cadastrou.",
    },
    {
      href: "/lembretes" as const,
      title: "Lembretes",
      text: reminder ? `${reminder.title}. ${formatDateTimeLabel(reminder.scheduled_at, timeZone)}.` : "Nenhum lembrete ativo.",
    },
    {
      href: "/relatorios" as const,
      title: "Relatório",
      text: "O período, só com o que está anotado.",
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="panel flex min-h-52 flex-col sm:col-span-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm text-muted-foreground">Próxima aplicação</h3>
              <Link href="/tratamento" className="text-link text-sm">
                Tratamento
              </Link>
            </div>
            <p className="mt-auto pt-6 font-heading text-[2.75rem] leading-none tracking-tight md:text-6xl">
              {doseHeadline}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">{doseDetail}</p>
            {lastApplication ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-sm">
                  Última: {formatDateTimeLabel(lastApplication.applied_at, timeZone)} · {applicationDose(lastApplication)}
                </p>
                <Button asChild>
                  <Link href={`/tratamento?aplicar=${lastApplication.medication_id}`}>Anotar aplicação</Link>
                </Button>
              </div>
            ) : (
              <div className="mt-5 border-t border-border pt-4">
                <Button asChild>
                  <Link href="/tratamento">{medications ? "Ver medicamentos" : "Cadastrar medicamento"}</Link>
                </Button>
              </div>
            )}
          </article>

          <article className="panel flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm text-muted-foreground">Água hoje</h3>
              <Link href="/hidratacao" className="text-link text-sm">
                Detalhes
              </Link>
            </div>
            <p className="mt-4 font-heading text-4xl leading-none tracking-tight">
              {waterMl}
              <span className="ml-1 text-lg text-muted-foreground">/ {waterGoal} ml</span>
            </p>
            <div
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-foreground/[0.07]"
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

          <Link href="/peso" className={tileLink}>
            <span className="flex items-start justify-between gap-3 text-sm text-muted-foreground">
              Progresso
              <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="mt-4 font-heading text-4xl leading-none tracking-tight">
              {current != null ? (
                <>
                  {decimal(current)}
                  <span className="ml-1 text-lg text-muted-foreground">kg</span>
                </>
              ) : (
                "Nenhum peso"
              )}
            </span>
            <span className="mt-auto pt-4 text-sm text-muted-foreground">
              {goal != null ? `Meta de ${decimal(goal)} kg` : "Sem meta no perfil"}
              {journey != null ? ` · ${journey}% do caminho` : ""}
            </span>
            {journey != null ? (
              <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                <span className="block h-full rounded-full bg-primary/80" style={{ width: `${journey}%` }} />
              </span>
            ) : null}
          </Link>

          <Link href="/alimentacao" className={tileLink}>
            <span className="flex items-start justify-between gap-3 text-sm text-muted-foreground">
              Alimentação
              <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="mt-4 font-heading text-4xl leading-none tracking-tight">{meals ?? 0}</span>
            <span className="mt-auto pt-4 text-sm text-muted-foreground">
              {meals === 1 ? "refeição anotada hoje" : "refeições anotadas hoje"}
            </span>
          </Link>

          <Link href="/sintomas" className={tileLink}>
            <span className="flex items-start justify-between gap-3 text-sm text-muted-foreground">
              Sintomas
              <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="mt-4 font-heading text-4xl leading-none tracking-tight">{symptoms ?? 0}</span>
            <span className="mt-auto pt-4 text-sm text-muted-foreground">
              {symptoms === 1 ? "anotação no diário" : "anotações no diário"}
            </span>
          </Link>
        </div>
      </section>

      <section aria-labelledby="acompanhar" className="enter mt-12 [animation-delay:120ms]">
        <h2 id="acompanhar" className="section-title">
          Acompanhar
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {followTiles.map((item) => (
            <Link key={item.href} href={item.href} className={`${tileLink} min-h-32`}>
              <span className="flex items-start justify-between gap-3">
                <span className="font-heading text-xl leading-tight">{item.title}</span>
                <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
              <span className="mt-auto pt-3 text-sm text-muted-foreground">{item.text}</span>
            </Link>
          ))}
        </div>
      </section>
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
      <div className="mb-10 h-24 max-w-md animate-pulse rounded-2xl bg-foreground/[0.05] motion-reduce:animate-none" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass h-52 rounded-2xl sm:col-span-2" />
        <div className="glass h-52 rounded-2xl" />
        <div className="glass h-36 rounded-2xl" />
        <div className="glass h-36 rounded-2xl" />
        <div className="glass h-36 rounded-2xl" />
      </div>
    </div>
  );
}
