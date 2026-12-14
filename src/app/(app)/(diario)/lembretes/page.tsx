import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import { ReminderForm, type ReminderFormDefaults } from "@/components/reminders/reminder-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteReminder } from "@/features/reminders/actions";
import { labelOf, recurrences, reminderTypes } from "@/lib/diary-labels";

import { ACCOUNT_TIMEZONE, formatDateTimeLabel, formatDateTimeLocal } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Lembretes",
};

async function LembretesContent({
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
  const [{ data: reminders }, { data: editing }] = await Promise.all([
    supabase
      .from("reminders")
      .select("id, title, description, reminder_type, scheduled_at, recurrence, enabled")
      .order("scheduled_at", { ascending: true }),
    editId
      ? supabase
          .from("reminders")
          .select("id, title, description, reminder_type, scheduled_at, recurrence, enabled")
          .eq("id", editId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const defaults: ReminderFormDefaults = editing
    ? {
        id: editing.id,
        title: editing.title,
        description: editing.description ?? "",
        reminder_type: editing.reminder_type,
        scheduled_at: formatDateTimeLocal(editing.scheduled_at, timeZone),
        recurrence: editing.recurrence ?? "",
        enabled: editing.enabled,
      }
    : {
        id: "",
        title: "",
        description: "",
        reminder_type: "record",
        scheduled_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
        recurrence: "",
        enabled: true,
      };

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Lembretes"
        description="Horários que você quer lembrar, guardados nesta conta."
      />
      <Alert className="mb-8">
        <AlertTitle>No diário, não no celular</AlertTitle>
        <AlertDescription>
          Eles aparecem aqui e no início. Esta versão não pede permissão do navegador e não envia aviso no aparelho.
        </AlertDescription>
      </Alert>
      <Workspace
        compose={
          <section className="panel grid min-w-0 gap-4">
            <h2 className="section-title">{editing ? "Editar lembrete" : "Novo lembrete"}</h2>
            {editing ? (
              <Button asChild variant="outline">
                <Link href="/lembretes">Cancelar</Link>
              </Button>
            ) : null}
            <ReminderForm key={defaults.id || "novo"} defaults={defaults} />
          </section>
        }
      >
        <section>
          <h2 className="section-title mb-4">Seus lembretes</h2>
          {(reminders ?? []).length === 0 ? (
            <EmptyState title="Nenhum lembrete" description="Crie um horário para registro, água ou um evento seu." />
          ) : (
            <ul className="record-list">
              {(reminders ?? []).map((row) => (
                <li key={row.id} className="py-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{row.title}</p>
                    <Badge variant={row.enabled ? "default" : "outline"}>{row.enabled ? "Ativo" : "Pausado"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {labelOf(reminderTypes, row.reminder_type)} · {labelOf(recurrences, row.recurrence ?? "")}
                  </p>
                  <p className="mt-1 text-sm">Data escolhida: {formatDateTimeLabel(row.scheduled_at, timeZone)}. Sem aviso no celular.</p>
                  {row.description ? <p className="mt-2 text-sm">{row.description}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/lembretes?editar=${row.id}`}>Editar</Link>
                    </Button>
                    <ConfirmDelete action={deleteReminder} id={row.id} question="Apagar este lembrete?" />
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

export default function LembretesPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <LembretesContent searchParams={searchParams} />
    </Suspense>
  );
}

