import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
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

function treatmentHref(query: {
  novo?: boolean;
  editar?: string;
  aplicar?: string;
  aplicacao?: string;
}) {
  const params = new URLSearchParams();
  if (query.novo) params.set("novo", "1");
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

type MedicationRow = {
  id: string;
  name: string;
  presentation: string | null;
  dosage_description: string | null;
  frequency: string | null;
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  active: boolean;
  created_at: string;
};

type ApplicationRow = {
  id: string;
  medication_id: string;
  dosage: string | null;
  dosage_unit: string | null;
  application_site: string | null;
  applied_at: string;
  notes: string | null;
};

async function TratamentoContent({
  searchParams,
}: {
  searchParams: Promise<{
    novo?: string;
    editar?: string;
    aplicar?: string;
    aplicacao?: string;
  }>;
}) {
  const params = await searchParams;
  const wantsNew = params.novo === "1";
  const editId = params.editar && uuidPattern.test(params.editar) ? params.editar : null;
  const applyId = params.aplicar && uuidPattern.test(params.aplicar) ? params.aplicar : null;
  const applicationId =
    params.aplicacao && uuidPattern.test(params.aplicacao) ? params.aplicacao : null;
  const { supabase } = await requireUser();

  const [{ data: records }, { data: editing }, { data: applications }, { data: editingApplication }] =
    await Promise.all([
      supabase
        .from("medications")
        .select(
          "id, name, presentation, dosage_description, frequency, start_date, end_date, notes, active, created_at",
        )
        .order("active", { ascending: false })
        .order("created_at", { ascending: false }),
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

  const rows = (records ?? []) as MedicationRow[];
  const activeRows = rows.filter((row) => row.active);
  const endedRows = rows.filter((row) => !row.active);
  const timeZone = ACCOUNT_TIMEZONE;

  const applicationsByMedication = new Map<string, ApplicationRow[]>();
  for (const application of (applications ?? []) as ApplicationRow[]) {
    const current = applicationsByMedication.get(application.medication_id) ?? [];
    current.push(application);
    applicationsByMedication.set(application.medication_id, current);
  }

  const medicationDefaults: MedicationFormDefaults = editing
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

  const selectedForDose =
    activeRows.find((row) => row.id === applyId) ??
    activeRows.find((row) => row.id === editingApplication?.medication_id) ??
    activeRows[0] ??
    null;

  const showMedicationForm = Boolean(editId || wantsNew || rows.length === 0);
  const showDoseForm = !showMedicationForm && selectedForDose != null;

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Tratamento"
        description="Anote a dose quando aplicar. O medicamento só precisa ser cadastrado uma vez."
        actions={
          activeRows.length > 0 && !showMedicationForm ? (
            <Button asChild variant="outline">
              <Link href={treatmentHref({ novo: true })}>Novo medicamento</Link>
            </Button>
          ) : null
        }
      />
      <Alert className="mb-10">
        <AlertTitle>Registro, não prescrição</AlertTitle>
        <AlertDescription>
          O Momon guarda o que você anota. Não indica medicamento, dose ou tratamento. A contagem usa só a frequência e a última aplicação anotadas.
        </AlertDescription>
      </Alert>

      <Workspace
        compose={
          showMedicationForm ? (
            <section className="panel stack-fields min-w-0">
              <div>
                <h2 className="section-title">
                  {editId ? "Editar medicamento" : rows.length === 0 ? "Primeiro medicamento" : "Novo medicamento"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {rows.length === 0
                    ? "Cadastre o que você usa. Depois, o dia a dia é só anotar a aplicação."
                    : "Nome, frequência e o que mais você quiser lembrar neste cadastro."}
                </p>
              </div>
              {editId || wantsNew ? (
                <Button asChild variant="outline">
                  <Link href="/tratamento">Cancelar</Link>
                </Button>
              ) : null}
              <MedicationForm key={medicationDefaults.id || (wantsNew ? "novo" : "primeiro")} defaults={medicationDefaults} />
            </section>
          ) : showDoseForm && selectedForDose ? (
            <section className="panel stack-fields min-w-0">
              <div>
                <h2 className="section-title">
                  {editingApplication ? "Editar aplicação" : "Anotar dose"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {editingApplication
                    ? "Ajuste o que estava errado nesta aplicação."
                    : "Registra a aplicação de agora. Não precisa cadastrar o medicamento de novo."}
                </p>
              </div>

              {activeRows.length > 1 && !editingApplication ? (
                <div className="grid gap-2.5">
                  <p className="text-sm font-medium">Medicamento</p>
                  <div className="flex flex-wrap gap-2">
                    {activeRows.map((row) => {
                      const selected = row.id === selectedForDose.id;
                      return (
                        <Button key={row.id} asChild variant={selected ? "default" : "outline"} size="sm">
                          <Link href={treatmentHref({ aplicar: row.id })} aria-current={selected ? "page" : undefined}>
                            {row.name}
                          </Link>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {editingApplication ? (
                    <>
                      Medicamento:{" "}
                      <span className="font-medium text-foreground">
                        {rows.find((row) => row.id === editingApplication.medication_id)?.name ?? "—"}
                      </span>
                    </>
                  ) : (
                    <>
                      Medicamento: <span className="font-medium text-foreground">{selectedForDose.name}</span>
                    </>
                  )}
                </p>
              )}

              {editingApplication ? (
                <Button asChild variant="outline">
                  <Link href={treatmentHref({ aplicar: editingApplication.medication_id })}>Cancelar</Link>
                </Button>
              ) : null}

              <ApplicationForm
                key={editingApplication?.id ?? `dose-${selectedForDose.id}`}
                defaults={
                  editingApplication
                    ? applicationDefaults(editingApplication, timeZone)
                    : {
                        id: "",
                        medication_id: selectedForDose.id,
                        dosage: "",
                        dosage_unit: "",
                        application_site: "",
                        applied_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
                        notes: "",
                        lista: "",
                      }
                }
              />
            </section>
          ) : (
            <section className="panel min-w-0">
              <EmptyState
                title="Nenhum medicamento em uso"
                description="Cadastre um medicamento para começar a anotar as doses."
              />
              <div className="mt-5">
                <Button asChild>
                  <Link href={treatmentHref({ novo: true })}>Cadastrar medicamento</Link>
                </Button>
              </div>
            </section>
          )
        }
      >
        <section className="min-w-0">
          <h2 className="section-title">Medicamentos</h2>
          {rows.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                title="Nenhum medicamento cadastrado"
                description="O cadastro fica à esquerda. Depois disso, a tela abre direto na anotação da dose."
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-8">
              {activeRows.length > 0 ? (
                <MedicationGroup
                  title={endedRows.length > 0 ? "Em uso" : undefined}
                  rows={activeRows}
                  applicationsByMedication={applicationsByMedication}
                  timeZone={timeZone}
                  selectedForDoseId={selectedForDose?.id ?? null}
                  editingApplicationId={editingApplication?.id ?? null}
                />
              ) : null}
              {endedRows.length > 0 ? (
                <MedicationGroup
                  title="Encerrados"
                  rows={endedRows}
                  applicationsByMedication={applicationsByMedication}
                  timeZone={timeZone}
                  selectedForDoseId={null}
                  editingApplicationId={editingApplication?.id ?? null}
                  quiet
                />
              ) : null}
            </div>
          )}
        </section>
      </Workspace>
    </>
  );
}

function MedicationGroup({
  title,
  rows,
  applicationsByMedication,
  timeZone,
  selectedForDoseId,
  editingApplicationId,
  quiet = false,
}: {
  title?: string;
  rows: MedicationRow[];
  applicationsByMedication: Map<string, ApplicationRow[]>;
  timeZone: string;
  selectedForDoseId: string | null;
  editingApplicationId: string | null;
  quiet?: boolean;
}) {
  return (
    <div>
      {title ? (
        <h3 className={quiet ? "eyebrow mb-3" : "mb-3 text-sm font-medium text-muted-foreground"}>{title}</h3>
      ) : null}
      <ul className="record-list">
        {rows.map((row) => {
          const start = formatDate(row.start_date);
          const end = formatDate(row.end_date);
          const details = [row.presentation, row.dosage_description, row.frequency].filter(Boolean);
          const apps = applicationsByMedication.get(row.id) ?? [];
          const latestApplication = apps[0];
          return (
            <li key={row.id}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-heading text-2xl leading-tight tracking-tight">{row.name}</p>
                <Badge variant={row.active ? "default" : "outline"}>
                  {row.active ? "Em uso" : "Encerrado"}
                </Badge>
              </div>
              {details.length > 0 ? (
                <p className="mt-1.5 text-sm text-muted-foreground">{details.join(" · ")}</p>
              ) : null}
              {start || end ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {start ? `Início ${start}` : "Sem início"}
                  {end ? ` · Término ${end}` : ""}
                </p>
              ) : null}
              {row.notes ? <p className="mt-2 text-sm leading-relaxed">{row.notes}</p> : null}

              {latestApplication ? (
                <div className="mt-4 rounded-xl border border-border bg-muted/40 px-4 py-3.5">
                  <p className="text-sm">
                    Última aplicação: {formatDateTimeLabel(latestApplication.applied_at, timeZone)}.{" "}
                    {doseText(latestApplication)}.
                  </p>
                  {row.active ? (
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {countdownSentence(latestApplication.applied_at, row.frequency ?? "", timeZone, new Date())}
                    </p>
                  ) : null}
                </div>
              ) : row.active ? (
                <p className="mt-4 text-sm text-muted-foreground">Nenhuma aplicação anotada ainda.</p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {row.active ? (
                  <Button asChild variant={selectedForDoseId === row.id && !editingApplicationId ? "default" : "outline"}>
                    <Link href={treatmentHref({ aplicar: row.id })}>Anotar dose</Link>
                  </Button>
                ) : null}
                <Button asChild variant="outline">
                  <Link href={treatmentHref({ editar: row.id })}>Editar</Link>
                </Button>
                <DeleteMedication id={row.id} />
              </div>

              <ApplicationList applications={apps} timeZone={timeZone} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function doseText(application: { dosage: string | null; dosage_unit: string | null }) {
  const text = [application.dosage, application.dosage_unit].filter(Boolean).join(" ");
  return text || "Sem dose anotada";
}

function applicationDefaults(application: ApplicationRow, timeZone: string): ApplicationFormDefaults {
  return {
    id: application.id,
    medication_id: application.medication_id,
    dosage: application.dosage ?? "",
    dosage_unit: application.dosage_unit ?? "",
    application_site: application.application_site ?? "",
    applied_at: formatDateTimeLocal(application.applied_at, timeZone),
    notes: application.notes ?? "",
    lista: "",
  };
}

function ApplicationList({
  applications,
  timeZone,
}: {
  applications: ApplicationRow[];
  timeZone: string;
}) {
  if (applications.length === 0) return null;

  return (
    <ul className="mt-5 grid gap-3">
      {applications.map((application) => {
        const dose = [application.dosage, application.dosage_unit].filter(Boolean).join(" ");
        return (
          <li key={application.id} className="rounded-xl border border-border bg-muted/50 px-4 py-3.5">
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
                <Link href={treatmentHref({ aplicacao: application.id })}>Editar aplicação</Link>
              </Button>
              <DeleteApplication id={application.id} />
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
  searchParams: Promise<{
    novo?: string;
    editar?: string;
    aplicar?: string;
    aplicacao?: string;
  }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <TratamentoContent searchParams={searchParams} />
    </Suspense>
  );
}
