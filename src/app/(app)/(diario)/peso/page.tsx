import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SegmentedNav } from "@/components/layout/segmented-nav";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import { DeleteWeight } from "@/components/weight/delete-weight";
import { WeightChart } from "@/components/weight/weight-chart";
import { WeightForm, type WeightFormDefaults } from "@/components/weight/weight-form";
import { Button } from "@/components/ui/button";
import { RelatedLinks } from "@/components/layout/related-links";
import { bodyMassIndex } from "@/lib/body-mass";
import { goalPaceLabel } from "@/lib/profile-options";
import { forecastGoal, type WeightForecast } from "@/lib/weight-forecast";

import { ACCOUNT_TIMEZONE, formatDateTimeLabel, formatDateTimeLocal, periodStartIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Peso",
};

const periods = [
  { id: "7", label: "7 dias", days: 7 },
  { id: "30", label: "30 dias", days: 30 },
  { id: "90", label: "90 dias", days: 90 },
  { id: "tudo", label: "Tudo", days: null },
] as const;

function decimalInput(value: number | string | null | undefined) {
  if (value == null || value === "") return "";
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, useGrouping: false }).format(number);
}

function kilograms(value: number | string | null | undefined) {
  const text = decimalInput(value);
  return text === "" ? null : `${text} kg`;
}

function periodHref(periodId: string, editId?: string) {
  const params = new URLSearchParams();
  if (periodId !== "tudo") params.set("periodo", periodId);
  if (editId) params.set("editar", editId);
  const query = params.toString();
  return query ? `/peso?${query}` : "/peso";
}

function signedKilograms(value: number) {
  return `${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(value)} kg`;
}

async function PesoContent({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; editar?: string }>;
}) {
  const params = await searchParams;
  const period = periods.find((item) => item.id === params.periodo) ?? periods[3];
  const editId =
    params.editar &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.editar)
      ? params.editar
      : null;
  const { supabase, userId } = await requireUser();
  const loadedProfile = await supabase
    .from("profiles")
    .select("height_cm, initial_weight_kg, goal_weight_kg, goal_pace")
    .eq("id", userId)
    .maybeSingle();
  const missingPace = loadedProfile.error?.code === "42703";
  const fallbackProfile = missingPace
    ? await supabase
        .from("profiles")
        .select("height_cm, initial_weight_kg, goal_weight_kg")
        .eq("id", userId)
        .maybeSingle()
    : null;
  const profile = missingPace ? fallbackProfile?.data : loadedProfile.data;
  const profileError = missingPace ? fallbackProfile?.error : loadedProfile.error;
  const timeZone = ACCOUNT_TIMEZONE;
  const start = period.days ? periodStartIso(period.days, timeZone) : null;

  let history = supabase
    .from("weight_records")
    .select("id, weight_kg, body_fat_percentage, waist_cm, hip_cm, notes, recorded_at")
    .order("recorded_at", { ascending: false });
  if (start) history = history.gte("recorded_at", start);

  const [{ data: records }, { data: latest }, { data: editing }] = await Promise.all([
    history,
    supabase
      .from("weight_records")
      .select("weight_kg, recorded_at")
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    editId
      ? supabase
          .from("weight_records")
          .select("id, weight_kg, body_fat_percentage, waist_cm, hip_cm, notes, recorded_at")
          .eq("id", editId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const rows = records ?? [];
  const { data: weightSeries } = await supabase
    .from("weight_records")
    .select("weight_kg, recorded_at")
    .order("recorded_at", { ascending: true });
  const forecast = forecastGoal(
    (weightSeries ?? []).map((row) => ({ at: row.recorded_at, kg: Number(row.weight_kg) })),
    goalNumber(profile?.goal_weight_kg),
  );
  const defaults: WeightFormDefaults = editing
    ? {
        id: editing.id,
        weight_kg: decimalInput(editing.weight_kg),
        body_fat_percentage: decimalInput(editing.body_fat_percentage),
        waist_cm: decimalInput(editing.waist_cm),
        hip_cm: decimalInput(editing.hip_cm),
        notes: editing.notes ?? "",
        recorded_at: formatDateTimeLocal(editing.recorded_at, timeZone),
      }
    : {
        id: "",
        weight_kg: "",
        body_fat_percentage: "",
        waist_cm: "",
        hip_cm: "",
        notes: "",
        recorded_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
      };

  const initial = profile?.initial_weight_kg == null ? null : Number(profile.initial_weight_kg);
  const goal = profile?.goal_weight_kg == null ? null : Number(profile.goal_weight_kg);
  const current = latest?.weight_kg == null ? null : Number(latest.weight_kg);
  const heightCm = profile?.height_cm == null ? null : Number(profile.height_cm);
  const massIndex = current != null && heightCm != null ? bodyMassIndex(current, heightCm) : null;
  const paceLabel = missingPace ? null : goalPaceLabel(loadedProfile.data?.goal_pace ?? null);
  const chartPoints = [...rows]
    .reverse()
    .map((row) => ({ recordedAt: row.recorded_at, kilograms: Number(row.weight_kg) }));

  return (
    <>
      <PageHeader
        title="Peso"
        description="Registros de peso, comparação com a meta e o ritmo que sai do que você anotou."
      />
      <RelatedLinks
        links={[
          { href: "/medidas", label: "Medidas" },
          { href: "/fotos", label: "Fotos" },
          { href: "/perfil", label: "Meta no perfil" },
        ]}
      />
      <Workspace
        compose={
          <section className="panel grid min-w-0 gap-4">
            <h2 className="section-title">{editing ? "Editar registro" : "Novo registro"}</h2>
            {editing ? (
              <Button asChild variant="outline">
                <Link href={periodHref(period.id)}>Cancelar</Link>
              </Button>
            ) : null}
            <WeightForm key={defaults.id || "novo"} defaults={defaults} />
          </section>
        }
      >
        <section className="panel min-w-0" aria-labelledby="comparacao">
          <h2 id="comparacao" className="section-title">Comparação</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
            <div className="sm:pr-5">
              <dt className="text-sm text-muted-foreground">Peso atual</dt>
              <dd className="mt-1.5 font-heading text-4xl leading-none tracking-tight">{kilograms(current) ?? "—"}</dd>
              {current == null ? <dd className="mt-1.5 text-sm text-muted-foreground">Nenhum registro</dd> : null}
            </div>
            <div className="sm:px-5">
              <dt className="text-sm text-muted-foreground">Peso inicial</dt>
              <dd className="mt-1.5 font-heading text-2xl leading-none">{kilograms(initial) ?? "Não informado"}</dd>
              {current != null && initial != null ? (
                <dd className="mt-1.5 text-sm text-muted-foreground">{signedKilograms(current - initial)} desde o início</dd>
              ) : null}
            </div>
            <div className="sm:pl-5">
              <dt className="text-sm text-muted-foreground">Meta</dt>
              <dd className="mt-1.5 font-heading text-2xl leading-none">{profileError ? "Não foi possível carregar" : kilograms(goal) ?? "Não informada"}</dd>
              {current != null && goal != null ? (
                <dd className="mt-1.5 text-sm text-muted-foreground">{signedKilograms(current - goal)} em relação à meta</dd>
              ) : null}
            </div>
          </dl>
          <div className="mt-6 grid gap-2 border-t border-border pt-5 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Ritmo e meta. </span>
              {forecastSentence(forecast, timeZone)}
            </p>
            {paceLabel ? <p>Preferência de ritmo: {paceLabel}. Ela não entra na conta da data.</p> : null}
            {massIndex != null ? (
              <p>
                IMC {new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(massIndex)}. Conta da altura e do último peso. Não é diagnóstico.
              </p>
            ) : current != null ? (
              <p>IMC não calculado: falta a altura no perfil.</p>
            ) : null}
          </div>
        </section>

        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">Histórico</h2>
            <SegmentedNav
              label="Período"
              items={periods.map((item) => ({
                href: periodHref(item.id, editing?.id),
                label: item.label,
                selected: item.id === period.id,
              }))}
            />
          </div>
          {rows.length > 0 ? (
            <div className="panel mb-4 py-4 md:py-5">
              <WeightChart points={chartPoints} />
            </div>
          ) : null}
          {rows.length === 0 ? (
            <EmptyState
              title={start ? "Nenhum registro neste período" : "Nenhum peso registrado"}
              description={
                start
                  ? "Os outros períodos continuam no filtro acima."
                  : "O histórico e o gráfico aparecem depois do primeiro registro."
              }
            />
          ) : (
            <ul className="record-list">
              {rows.map((row) => {
                const measures = [
                  row.body_fat_percentage != null ? `Gordura ${decimalInput(row.body_fat_percentage)}%` : null,
                  row.waist_cm != null ? `Cintura ${decimalInput(row.waist_cm)} cm` : null,
                  row.hip_cm != null ? `Quadril ${decimalInput(row.hip_cm)} cm` : null,
                ].filter(Boolean);
                return (
                  <li key={row.id} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-heading text-xl leading-none">{kilograms(row.weight_kg)}</p>
                      <time dateTime={row.recorded_at} className="text-sm text-muted-foreground">
                        {formatDateTimeLabel(row.recorded_at, timeZone)}
                      </time>
                    </div>
                    {measures.length > 0 ? (
                      <p className="mt-1.5 text-sm text-muted-foreground">{measures.join(" · ")}</p>
                    ) : null}
                    {row.notes ? <p className="mt-2 text-sm leading-relaxed">{row.notes}</p> : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button asChild variant="outline">
                        <Link href={periodHref(period.id, row.id)}>Editar</Link>
                      </Button>
                      <DeleteWeight id={row.id} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </Workspace>
    </>
  );
}

function goalNumber(value: number | string | null | undefined) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function weekText(kgPerWeek: number) {
  const formatted = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, signDisplay: "exceptZero" }).format(kgPerWeek);
  return `${formatted} kg por semana`;
}

function forecastSentence(forecast: WeightForecast, timeZone: string) {
  if (forecast.kind === "need-two") return "Faltam dois pesos em datas diferentes para calcular o ritmo.";
  if (forecast.kind === "no-goal") return "Informe a meta no perfil para projetar uma data.";
  if (forecast.kind === "flat") return `Os pesos anotados quase não mudam (${weekText(forecast.kgPerWeek)}), então não há data.`;
  if (forecast.kind === "away") return `O ritmo dos pesos anotados é ${weekText(forecast.kgPerWeek)}. Esse sentido não aponta para a meta, então não há data.`;
  return `Ritmo dos pesos anotados: ${weekText(forecast.kgPerWeek)}. Nesse ritmo, a meta cai em ${formatDateTimeLabel(forecast.arrivesAt, timeZone)}. É a conta dos registros, não uma garantia.`;
}

export default function PesoPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; editar?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <PesoContent searchParams={searchParams} />
    </Suspense>
  );
}
