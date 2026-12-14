import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SegmentedNav } from "@/components/layout/segmented-nav";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import {
  ApplicationForm,
  type ApplicationFormDefaults,
} from "@/components/treatment/application-form";
import { DeleteApplication } from "@/components/treatment/delete-application";
import { DeleteMedication } from "@/components/treatment/delete-medication";
import { MedicationForm, type MedicationFormDefaults } from "@/components/treatment/medication-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { ACCOUNT_TIMEZONE, formatDateTimeLabel, formatDateTimeLocal } from "@/lib/datetime";
import { countdownSentence } from "@/lib/next-dose";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Tratamento",
};

const lists = [
  { id: "todos", label: "Todos" },
  { id: "em-uso", label: "Em uso" },
] as const;

function treatmentHref(query: {
  lista?: string;
  editar?: string;
  aplicar?: string;
  aplicacao?: string;
}) {
  const params = new URLSearchParams();
  if (query.lista === "em-uso") params.set("lista", "em-uso");
  if (query.editar) params.set("editar", query.editar);
  if (query.aplicar) params.set("aplicar", query.aplicar);
  if (query.aplicacao) params.set("aplicacao", query.aplicacao);
  const text = params.toString();
  return text ? `/tratamento?${text}` : "/tratamento";
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatDate(value: string | null) {
  if (!value) return null;
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return null;
  return `${day}/${month}/${year}`;
}

const emptyDefaults: MedicationFormDefaults = {
  id: "",
  name: "",
  presentation: "",
  dosage_description: "",
  frequency: "",
  start_date: "",
  end_date: "",
  notes: "",
  active: true,
};

async function TratamentoContent({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; editar?: string; aplicar?: string; aplicacao?: string }>;
}) {
  const params = await searchParams;
  const list = lists.find((item) => item.id === params.lista) ?? lists[0];
  const editId = params.editar && uuidPattern.test(params.editar) ? params.editar : null;
  const applyId = params.aplicar && uuidPattern.test(params.aplicar) ? params.aplicar : null;
  const applicationId =
    params.aplicacao && uuidPattern.test(params.aplicacao) ? params.aplicacao : null;
  const { supabase } = await requireUser();

  let history = supabase
    .from("medications")
    .select(
      "id, name, presentation, dosage_description, frequency, start_date, end_date, notes, active, created_at",
    )
    .order("created_at", { ascending: false });
  if (list.id === "em-uso") history = history.eq("active", true);

  const [{ data: records }, countResult, { data: editing }, { data: applications }, { data: editingApplication }] =
    await Promise.all([
      history,
      list.id === "em-uso"
        ? supabase.from("medications").select("id", { count: "exact", head: true })
        : Promise.resolve({ count: null as number | null }),
      editId
        ? supabase
            .from("medications")
            .select(
              "id, name, presentation, dosage_description, frequency, start_date, end_date, notes, active",
            )
            .eq("id", editId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("applications")
        .select("id, medication_id, dosage, dosage_unit, application_site, applied_at, notes")
        .order("applied_at", { ascending: false })
        .limit(100),
      applicationId
        ? supabase
            .from("applications")
            .select("id, medication_id, dosage, dosage_unit, application_site, applied_at, notes")
            .eq("id", applicationId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const rows = records ?? [];
  const count = list.id === "em-uso" ? countResult.count : rows.length;
  const timeZone = ACCOUNT_TIMEZONE;
  const applicationsByMedication = new Map<string, NonNullable<typeof applications>>();
  for (const application of applications ?? []) {
    const current = applicationsByMedication.get(application.medication_id) ?? [];
    current.push(application);
    applicationsByMedication.set(application.medication_id, current);
  }
  const defaults: MedicationFormDefaults = editing
    ? {
        id: editing.id,
        name: editing.name,
        presentation: editing.presentation ?? "",
        dosage_description: editing.dosage_description ?? "",
        frequency: editing.frequency ?? "",
        start_date: editing.start_date ?? "",
        end_date: editing.end_date ?? "",
        notes: editing.notes ?? "",
        active: editing.active,
      }
    : emptyDefaults;

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Tratamento"
        description="Medicamentos e aplicações que você decidir anotar."
      />
      <Alert className="mb-8">
        <AlertTitle>Registro, não prescrição</AlertTitle>
        <AlertDescription>
          O Momon guarda o que você anota. Não indica medicamento, dose ou tratamento. A contagem usa só a frequência e a última aplicação anotadas.
        </AlertDescription>
      </Alert>
      <Workspace
        compose={
          <section className="panel grid min-w-0 gap-4">
            <h2 className="section-title">
              {editing ? "Editar medicamento" : "Novo medicamento"}
            </h2>
            {editing ? (
              <Button asChild variant="outline">
                <Link href={treatmentHref({ lista: list.id })}>Cancelar</Link>
              </Button>
            ) : null}
            <MedicationForm key={defaults.id || "novo"} defaults={defaults} />
          </section>
        }
      >
      <section className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Medicamentos</h2>
          <SegmentedNav
            label="Lista"
            items={lists.map((item) => ({
              href: treatmentHref({ lista: item.id, editar: editing?.id }),
              label: item.label,
              selected: item.id === list.id,
            }))}
          />
        </div>
        {rows.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title={count ? "Nenhum medicamento em uso" : "Nenhum medicamento cadastrado"}
              description={
                count
                  ? "Os encerrados continuam em Todos."
                  : "O histórico aparece depois do primeiro cadastro."
              }
            />
          </div>
        ) : (
          <ul className="mt-6 record-list">
            {rows.map((row) => {
              const start = formatDate(row.start_date);
              const end = formatDate(row.end_date);
              const applicationBeingEdited =
                editingApplication?.medication_id === row.id ? editingApplication : null;
              const details = [row.presentation, row.dosage_description, row.frequency].filter(Boolean);
              return (
                <li key={row.id} className="py-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-2xl leading-tight tracking-tight">{row.name}</p>
                    <Badge variant={row.active ? "default" : "outline"}>
                      {row.active ? "Em uso" : "Encerrado"}
                    </Badge>
                  </div>
                  {details.length > 0 ? (
                    <p className="mt-1 text-sm text-muted-foreground">{details.join(" · ")}</p>
                  ) : null}
                  {start || end ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {start ? `Início ${start}` : "Sem início"}
                      {end ? ` · Término ${end}` : ""}
                    </p>
                  ) : null}
                  {row.notes ? <p className="mt-2 text-sm leading-relaxed">{row.notes}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={treatmentHref({ lista: list.id, editar: row.id })}>Editar</Link>
                    </Button>
                    <DeleteMedication id={row.id} />
                    <Button asChild variant="outline">
                      <Link href={treatmentHref({ lista: list.id, aplicar: row.id })}>
                        Registrar aplicação
                      </Link>
                    </Button>
                  </div>
                  {applyId === row.id ? (
                    <>
                      <Button asChild variant="ghost" className="mt-4">
                        <Link href={treatmentHref({ lista: list.id })}>Cancelar</Link>
                      </Button>
                      <ApplicationForm
                        key={`nova-${row.id}`}
                        defaults={{
                          id: "",
                          medication_id: row.id,
                          dosage: "",
                          dosage_unit: "",
                          application_site: "",
                          applied_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
                          notes: "",
                          lista: list.id,
                        }}
                      />
                    </>
                  ) : null}
                  {applicationBeingEdited ? (
                    <>
                      <Button asChild variant="ghost" className="mt-4">
                        <Link href={treatmentHref({ lista: list.id })}>Cancelar</Link>
                      </Button>
                      <ApplicationForm
                        key={applicationBeingEdited.id}
                        defaults={applicationDefaults(applicationBeingEdited, timeZone, list.id)}
                      />
                    </>
                  ) : null}
                  {(() => {
                    const latestApplication = (applicationsByMedication.get(row.id) ?? [])[0];
                    if (!latestApplication) return null;
                    return (
                      <>
                        <p className="mt-4 text-sm">
                          Última aplicação: {formatDateTimeLabel(latestApplication.applied_at, timeZone)}. {doseText(latestApplication)}.
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {countdownSentence(latestApplication.applied_at, row.frequency ?? "", timeZone, new Date())}
                        </p>
                      </>
                    );
                  })()}
                  <ApplicationList
                    applications={applicationsByMedication.get(row.id) ?? []}
                    timeZone={timeZone}
                    lista={list.id}
                  />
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

function doseText(application: { dosage: string | null; dosage_unit: string | null }) {
  const text = [application.dosage, application.dosage_unit].filter(Boolean).join(" ");
  return text || "Sem dose anotada";
}

function applicationDefaults(
  application: {
    id: string;
    medication_id: string;
    dosage: string | null;
    dosage_unit: string | null;
    application_site: string | null;
    applied_at: string;
    notes: string | null;
  },
  timeZone: string,
  lista: string,
): ApplicationFormDefaults {
  return {
    id: application.id,
    medication_id: application.medication_id,
    dosage: application.dosage ?? "",
    dosage_unit: application.dosage_unit ?? "",
    application_site: application.application_site ?? "",
    applied_at: formatDateTimeLocal(application.applied_at, timeZone),
    notes: application.notes ?? "",
    lista,
  };
}

function ApplicationList({
  applications,
  timeZone,
  lista,
}: {
  applications: {
    id: string;
    dosage: string | null;
    dosage_unit: string | null;
    application_site: string | null;
    applied_at: string;
    notes: string | null;
  }[];
  timeZone: string;
  lista: string;
}) {
  if (applications.length === 0) {
    return <p className="mt-4 text-sm text-muted-foreground">Nenhuma aplicação anotada.</p>;
  }

  return (
    <ul className="mt-4 grid gap-3">
      {applications.map((application) => {
        const dose = [application.dosage, application.dosage_unit].filter(Boolean).join(" ");
        return (
          <li key={application.id} className="rounded-xl border border-foreground/[0.06] bg-foreground/[0.035] px-4 py-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{dose || "Sem dose anotada"}</p>
              <time dateTime={application.applied_at} className="text-sm text-muted-foreground">
                {formatDateTimeLabel(application.applied_at, timeZone)}
              </time>
            </div>
            {application.application_site ? (
              <p className="mt-1 text-sm text-muted-foreground">{application.application_site}</p>
            ) : null}
            {application.notes ? <p className="mt-2 text-sm leading-relaxed">{application.notes}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href={treatmentHref({ lista, aplicacao: application.id })}>Editar aplicação</Link>
              </Button>
              <DeleteApplication id={application.id} lista={lista} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function TratamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; editar?: string; aplicar?: string; aplicacao?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <TratamentoContent searchParams={searchParams} />
    </Suspense>
  );
}

