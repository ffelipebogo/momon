import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import { SymptomNameForm, SymptomRecordForm, type SymptomRecordDefaults } from "@/components/symptoms/symptom-forms";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { deleteSymptom, deleteSymptomRecord } from "@/features/symptoms/actions";
import { labelOf, intensities } from "@/lib/diary-labels";

import { ACCOUNT_TIMEZONE, formatDateTimeLabel, formatDateTimeLocal, periodStartIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Sintomas",
};

type SymptomRelation = { name: string } | { name: string }[] | null;

function relatedName(value: SymptomRelation) {
  if (!value) return "Sintoma";
  return Array.isArray(value) ? value[0]?.name ?? "Sintoma" : value.name;
}

async function SintomasContent({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  const params = await searchParams;
  const editId =
    params.editar && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.editar)
      ? params.editar
      : null;
  const { supabase } = await requireUser();
  const timeZone = ACCOUNT_TIMEZONE;
  const since = periodStartIso(30, timeZone);

  const [{ data: symptoms }, { data: records }, { data: editing }] = await Promise.all([
    supabase.from("symptoms").select("id, name, user_id").order("name"),
    supabase
      .from("symptom_records")
      .select("id, symptom_id, intensity, notes, recorded_at, symptoms(name)")
      .order("recorded_at", { ascending: false }),
    editId
      ? supabase
          .from("symptom_records")
          .select("id, symptom_id, intensity, notes, recorded_at")
          .eq("id", editId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const options = [...(symptoms ?? [])].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const ownSymptoms = options.filter((item) => item.user_id);
  const counts = new Map<string, { name: string; count: number }>();
  const recent = (records ?? []).filter((row) => !since || row.recorded_at >= since);
  for (const row of recent) {
    const current = counts.get(row.symptom_id) ?? { name: relatedName(row.symptoms as SymptomRelation), count: 0 };
    current.count += 1;
    counts.set(row.symptom_id, current);
  }
  const trends = [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"));
  const trendMax = Math.max(1, ...trends.map((item) => item.count));
  const defaults: SymptomRecordDefaults = editing
    ? {
        id: editing.id,
        symptom_id: editing.symptom_id,
        intensity: String(editing.intensity),
        notes: editing.notes ?? "",
        recorded_at: formatDateTimeLocal(editing.recorded_at, timeZone),
      }
    : {
        id: "",
        symptom_id: "",
        intensity: "1",
        notes: "",
        recorded_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
      };

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Sintomas"
        description="O que você sentiu, na intensidade que você escolher. O Momon não interpreta isso como diagnóstico."
      />
      <Alert className="mb-8">
        <AlertTitle>Registro, não diagnóstico</AlertTitle>
        <AlertDescription>
          A lista e a contagem mostram só as suas anotações. Não indicam causa nem tratamento.
        </AlertDescription>
      </Alert>
      <Workspace
        compose={
          <>
            <section className="panel grid min-w-0 gap-4">
              <h2 className="section-title">{editing ? "Editar anotação" : "Nova anotação"}</h2>
              {editing ? (
                <Button asChild variant="outline">
                  <Link href="/sintomas">Cancelar</Link>
                </Button>
              ) : null}
              <SymptomRecordForm key={defaults.id || "nova"} symptoms={options} defaults={defaults} />
            </section>
            <section className="panel grid min-w-0 gap-4">
              <h2 className="section-title">Sintoma personalizado</h2>
              <SymptomNameForm />
              {ownSymptoms.length > 0 ? (
                <ul className="grid">
                  {ownSymptoms.map((symptom) => (
                    <li key={symptom.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-3">
                      <span>{symptom.name}</span>
                      <ConfirmDelete action={deleteSymptom} id={symptom.id} question="Apagar este sintoma e as anotações dele?" />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </>
        }
      >
        <section className="panel min-w-0">
          <h2 className="section-title">Últimos 30 dias</h2>
          <p className="mt-2 text-sm text-muted-foreground">Quantas vezes você anotou cada sintoma.</p>
          {trends.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma anotação neste período.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {trends.map((item) => (
                <li key={item.name} className="grid gap-1.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span>{item.name}</span>
                    <span className="font-medium tabular-nums">{item.count}</span>
                  </div>
                  <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                    <div className="h-full rounded-full bg-primary/70" style={{ width: `${Math.round((item.count / trendMax) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="section-title mb-4">Histórico</h2>
          {(records ?? []).length === 0 ? (
            <EmptyState title="Nenhum sintoma anotado" description="Escolha um da lista ou crie o seu." />
          ) : (
            <ul className="record-list">
              {(records ?? []).map((row) => (
                <li key={row.id} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">{relatedName(row.symptoms as SymptomRelation)}</p>
                    <p className="text-sm text-muted-foreground">{formatDateTimeLabel(row.recorded_at, timeZone)}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <span aria-hidden="true" className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <span
                          key={level}
                          className={level <= Number(row.intensity) ? "size-2.5 rounded-full bg-primary" : "size-2.5 rounded-full bg-foreground/12"}
                        />
                      ))}
                    </span>
                    {labelOf(intensities, String(row.intensity))}
                  </div>
                  {row.notes ? <p className="mt-2 text-sm">{row.notes}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/sintomas?editar=${row.id}`}>Editar</Link>
                    </Button>
                    <ConfirmDelete action={deleteSymptomRecord} id={row.id} question="Apagar esta anotação?" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Workspace>
    </>
  );
}

export default function SintomasPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <SintomasContent searchParams={searchParams} />
    </Suspense>
  );
}

