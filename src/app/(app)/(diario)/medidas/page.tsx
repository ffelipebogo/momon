import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { RelatedLinks } from "@/components/layout/related-links";
import { PageHeader } from "@/components/page-header";
import { ConfirmDelete } from "@/components/confirm-delete";
import { MeasurementForm } from "@/components/progress/extra-forms";
import { deleteMeasurement } from "@/features/progress/actions";
import { ACCOUNT_TIMEZONE, formatDateTimeLabel } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Medidas",
};

function decimalInput(value: number | string | null | undefined) {
  if (value == null || value === "") return "";
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, useGrouping: false }).format(number);
}

async function MedidasContent() {
  const { supabase } = await requireUser();
  const timeZone = ACCOUNT_TIMEZONE;
  const result = await supabase
    .from("body_measurements")
    .select("id, name, value_cm, recorded_at")
    .order("recorded_at", { ascending: false });
  const missing = ["PGRST204", "42703", "42P01", "PGRST205"].includes(result.error?.code ?? "");
  const rows = missing ? [] : (result.data ?? []);

  return (
    <>
      <PageHeader
        title="Medidas"
        description="Cintura, quadril ou outro nome que você quiser. O valor é o que você medir."
      />
      <RelatedLinks
        links={[
          { href: "/peso", label: "Peso" },
          { href: "/fotos", label: "Fotos" },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:items-start xl:gap-10">
        <section className="panel stack-fields min-w-0">
          <h2 className="section-title">Nova medida</h2>
          {missing ? (
            <p role="alert" className="text-sm text-destructive">
              As medidas nomeadas entram depois da migration nova.
            </p>
          ) : (
            <MeasurementForm />
          )}
        </section>

        <section className="min-w-0">
          <h2 className="section-title mb-4">Histórico</h2>
          {missing ? null : rows.length === 0 ? (
            <EmptyState
              title="Nenhuma medida registrada"
              description="O histórico aparece depois da primeira medida."
            />
          ) : (
            <ul className="record-list">
              {rows.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    <span className="font-medium text-foreground">
                      {item.name}: {decimalInput(item.value_cm)} cm
                    </span>
                    <span className="mt-1 block text-muted-foreground">
                      {formatDateTimeLabel(item.recorded_at, timeZone)}
                    </span>
                  </span>
                  <ConfirmDelete action={deleteMeasurement} id={item.id} question="Apagar esta medida?" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function MedidasPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <MedidasContent />
    </Suspense>
  );
}
