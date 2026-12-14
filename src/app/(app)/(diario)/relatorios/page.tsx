import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SegmentedNav } from "@/components/layout/segmented-nav";
import { PageHeader } from "@/components/page-header";
import { PrintReport } from "@/components/reports/print-report";
import { WeightChart } from "@/components/weight/weight-chart";
import { bodyMassIndex } from "@/lib/body-mass";
import { intensities, labelOf } from "@/lib/diary-labels";

import { ACCOUNT_TIMEZONE, formatDateTimeLabel, periodStartIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Relatório",
};

const periods = [
  { id: "7", label: "7 dias", days: 7 },
  { id: "30", label: "30 dias", days: 30 },
  { id: "90", label: "90 dias", days: 90 },
  { id: "tudo", label: "Tudo", days: null },
] as const;

function amount(value: number, unit: string) {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value)} ${unit}`;
}

function relatedName(value: { name: string } | { name: string }[] | null, fallback: string) {
  if (!value) return fallback;
  return Array.isArray(value) ? value[0]?.name ?? fallback : value.name;
}

function hrefFor(periodId: string) {
  return periodId === "tudo" ? "/relatorios" : `/relatorios?periodo=${periodId}`;
}

async function RelatorioContent({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const params = await searchParams;
  const period = periods.find((item) => item.id === params.periodo) ?? periods[1];
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, height_cm")
    .eq("id", userId)
    .maybeSingle();
  const timeZone = ACCOUNT_TIMEZONE;
  const start = period.days ? periodStartIso(period.days, timeZone) : null;

  let weights = supabase
    .from("weight_records")
    .select("weight_kg, waist_cm, hip_cm, recorded_at")
    .order("recorded_at", { ascending: false });
  let meals = supabase.from("food_records").select("calories");
  let water = supabase.from("hydration_records").select("amount_ml");
  let symptoms = supabase.from("symptom_records").select("recorded_at, intensity, symptoms(name)").order("recorded_at", { ascending: false });
  let applications = supabase
    .from("applications")
    .select("dosage, dosage_unit, applied_at, medications(name)")
    .order("applied_at", { ascending: false });
  if (start) {
    weights = weights.gte("recorded_at", start);
    meals = meals.gte("recorded_at", start);
    water = water.gte("recorded_at", start);
    symptoms = symptoms.gte("recorded_at", start);
    applications = applications.gte("applied_at", start);
  }

  const [weightResult, mealResult, waterResult, symptomResult, applicationResult] = await Promise.all([
    weights,
    meals,
    water,
    symptoms,
    applications,
  ]);

  const weightRows = weightResult.data ?? [];
  const mealRows = mealResult.data ?? [];
  const waterRows = waterResult.data ?? [];
  const symptomRows = symptomResult.data ?? [];
  const chartPoints = [...weightRows]
    .reverse()
    .map((row) => ({ recordedAt: row.recorded_at, kilograms: Number(row.weight_kg) }));
  const calories = mealRows.flatMap((row) => (row.calories == null ? [] : [Number(row.calories)]));
  const waterMl = waterRows.reduce((sum, row) => sum + row.amount_ml, 0);
  const counts = new Map<string, number>();
  for (const row of symptomRows) {
    const related = row.symptoms as { name: string } | { name: string }[] | null;
    const name = !related ? "Sintoma" : Array.isArray(related) ? related[0]?.name ?? "Sintoma" : related.name;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const symptomCounts = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
  const applicationRows = applicationResult.data ?? [];
  const heightCm = profile?.height_cm == null ? null : Number(profile.height_cm);
  const reportWeight = weightRows[0] ? Number(weightRows[0].weight_kg) : null;
  const massIndex = reportWeight != null && heightCm != null ? bodyMassIndex(reportWeight, heightCm) : null;
  const timeline = [
    ...applicationRows.map((row) => {
      const dose = [row.dosage, row.dosage_unit].filter(Boolean).join(" ") || "Sem dose anotada";
      return {
        at: row.applied_at,
        text: `Aplicação de ${relatedName(row.medications as { name: string } | { name: string }[] | null, "medicamento")}: ${dose}`,
      };
    }),
    ...symptomRows.map((row) => ({
      at: row.recorded_at,
      text: `Sintoma: ${relatedName(row.symptoms as { name: string } | { name: string }[] | null, "Sintoma")}, ${labelOf(intensities, String(row.intensity))}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const waist = weightRows.find((row) => row.waist_cm != null);
  const hip = weightRows.find((row) => row.hip_cm != null);

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Relatório"
        description="Números do período, só a partir do que está anotado. Onde falta um valor, o relatório diz que ele não foi informado."
        actions={<PrintReport />}
      />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <SegmentedNav
          label="Período"
          className="print:hidden"
          items={periods.map((item) => ({ href: hrefFor(item.id), label: item.label, selected: item.id === period.id }))}
        />
        <p className="text-sm text-muted-foreground">
          {profile?.full_name?.trim() || "Conta"} · {period.label}
          {weightRows[0] ? ` · último peso em ${formatDateTimeLabel(weightRows[0].recorded_at, timeZone)}` : ""}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2 print:block">
        <section className="panel min-w-0 lg:col-span-2 print:mb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="section-title">Peso</h2>
            {weightRows.length > 0 ? (
              <p className="text-sm text-muted-foreground">{weightRows.length === 1 ? "1 registro" : `${weightRows.length} registros`}</p>
            ) : null}
          </div>
          {weightRows.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nenhum peso neste período.</p>
          ) : (
            <div className="mt-4">
              <WeightChart points={chartPoints} />
            </div>
          )}
          <div className="mt-4 grid gap-1 text-sm text-muted-foreground">
            <p>{waist ? `Última cintura informada: ${amount(Number(waist.waist_cm), "cm")}.` : "Nenhuma cintura informada neste período."}</p>
            <p>{hip ? `Último quadril informado: ${amount(Number(hip.hip_cm), "cm")}.` : "Nenhum quadril informado neste período."}</p>
            {massIndex != null ? (
              <p className="mt-2">
                IMC {new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(massIndex)}. Conta da altura e do peso mais recente deste período. Não é diagnóstico.
              </p>
            ) : null}
          </div>
        </section>
        <section className="panel min-w-0 print:mb-8">
          <h2 className="section-title">Alimentação</h2>
          <p className="mt-3 font-heading text-3xl leading-none">
            {mealRows.length}
            <span className="ml-1.5 text-base text-muted-foreground">{mealRows.length === 1 ? "refeição" : "refeições"}</span>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {calories.length === 0
              ? "Nenhuma caloria informada."
              : `${amount(calories.reduce((sum, value) => sum + value, 0), "kcal informadas")}, em ${calories.length} de ${mealRows.length}.`}
          </p>
        </section>
        <section className="panel min-w-0 print:mb-8">
          <h2 className="section-title">Água</h2>
          <p className="mt-3 font-heading text-3xl leading-none">
            {new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(waterMl)}
            <span className="ml-1.5 text-base text-muted-foreground">ml</span>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {waterRows.length === 0 ? "Nenhum volume neste período." : `Em ${waterRows.length} ${waterRows.length === 1 ? "anotação" : "anotações"}.`}
          </p>
        </section>
        <section className="panel min-w-0 print:mb-8">
          <h2 className="section-title">Tratamento</h2>
          {applicationRows.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nenhuma aplicação neste período.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {applicationRows.map((row, index) => {
                const dose = [row.dosage, row.dosage_unit].filter(Boolean).join(" ") || "Sem dose anotada";
                const name = relatedName(row.medications as { name: string } | { name: string }[] | null, "Medicamento");
                return (
                  <li key={`${row.applied_at}-${index}`} className="text-sm">
                    {name}. {dose}. {formatDateTimeLabel(row.applied_at, timeZone)}.
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section className="panel min-w-0 print:mb-8">
          <h2 className="section-title">Sintomas</h2>
          {symptomCounts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nenhuma anotação neste período.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {symptomCounts.map(([name, count]) => (
                <li key={name} className="flex justify-between gap-3 text-sm">
                  <span>{name}</span>
                  <span className="font-medium tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-muted-foreground">Contagem das anotações. Não é diagnóstico.</p>
        </section>
        <section className="panel min-w-0 lg:col-span-2">
          <h2 className="section-title">Linha do tempo</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A ordem é a data anotada. Não indica que o sintoma veio da aplicação.
          </p>
          {timeline.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Nenhuma aplicação ou sintoma neste período.</p>
          ) : (
            <ol className="mt-4 grid gap-0 border-l border-border pl-5">
              {timeline.map((event, index) => (
                <li key={`${event.at}-${index}`} className="relative py-1.5 text-sm">
                  <span aria-hidden="true" className="absolute top-3 -left-[1.53rem] size-2 rounded-full bg-primary ring-4 ring-background" />
                  <time dateTime={event.at} className="text-muted-foreground">{formatDateTimeLabel(event.at, timeZone)}</time>
                  <span>. {event.text}.</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
      <p className="mt-10 text-sm print:hidden">
        <Link href="/inicio" className="text-link">
          Voltar ao início
        </Link>
      </p>
    </>
  );
}

export default function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <RelatorioContent searchParams={searchParams} />
    </Suspense>
  );
}
