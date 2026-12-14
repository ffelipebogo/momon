import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { HydrationForm, type HydrationFormDefaults } from "@/components/hydration/hydration-form";
import { RelatedLinks } from "@/components/layout/related-links";
import { SegmentedNav } from "@/components/layout/segmented-nav";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { addHydration, deleteHydration } from "@/features/hydration/actions";

import { ACCOUNT_TIMEZONE, calendarDateKey, dayRangeIso, formatDateTimeLabel, formatDateTimeLocal } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Água",
};

const quickAmounts = [200, 250, 350, 500];

function listHref(lista: string, editId?: string) {
  const params = new URLSearchParams();
  if (lista === "tudo") params.set("lista", "tudo");
  if (editId) params.set("editar", editId);
  const query = params.toString();
  return query ? `/hidratacao?${query}` : "/hidratacao";
}

async function HidratacaoContent({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; editar?: string }>;
}) {
  const params = await searchParams;
  const lista = params.lista === "tudo" ? "tudo" : "hoje";
  const editId =
    params.editar && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.editar)
      ? params.editar
      : null;
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("hydration_goal_ml")
    .eq("id", userId)
    .maybeSingle();
  const timeZone = ACCOUNT_TIMEZONE;
  const goal = profile?.hydration_goal_ml ?? 2000;
  const today = calendarDateKey(new Date(), timeZone);
  const range = dayRangeIso(today, timeZone);

  let history = supabase
    .from("hydration_records")
    .select("id, amount_ml, recorded_at")
    .order("recorded_at", { ascending: false });
  if (lista !== "tudo" && range) history = history.gte("recorded_at", range.start).lt("recorded_at", range.end);

  const [{ data: records }, { data: editing }] = await Promise.all([
    history,
    editId
      ? supabase.from("hydration_records").select("id, amount_ml, recorded_at").eq("id", editId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const rows = records ?? [];
  const todayAmounts =
    lista === "tudo" && range
      ? rows.filter((row) => row.recorded_at >= range.start && row.recorded_at < range.end)
      : rows;
  const total = todayAmounts.reduce((sum, row) => sum + row.amount_ml, 0);
  const width = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;
  const defaults: HydrationFormDefaults = editing
    ? {
        id: editing.id,
        amount_ml: String(editing.amount_ml),
        recorded_at: formatDateTimeLocal(editing.recorded_at, timeZone),
        lista,
      }
    : {
        id: "",
        amount_ml: "",
        recorded_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
        lista,
      };

  return (
    <>
      <PageHeader
        eyebrow="Diário"
        title="Água"
        description="Volumes que você anotar. A meta é a que está no perfil, sem sugestão de quanto beber."
      />
      <RelatedLinks
        links={[
          { href: "/alimentacao", label: "Refeições" },
          { href: "/perfil", label: "Mudar a meta" },
        ]}
      />
      <Workspace
        compose={
          <>
            <section className="panel" aria-labelledby="agua-hoje">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="agua-hoje" className="section-title">Hoje</h2>
                <p className="text-sm text-muted-foreground">Meta de {goal} ml</p>
              </div>
              <p className="mt-4 font-heading text-5xl leading-none tracking-tight">
                {total}
                <span className="ml-1.5 text-xl text-muted-foreground">ml</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {total === 0 ? "Nada anotado hoje." : `${width}% da meta.`}
              </p>
              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-foreground/[0.07]"
                role="progressbar"
                aria-label="Volume anotado hoje em relação à meta"
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={Math.min(total, goal)}
                aria-valuetext={`${total} de ${goal} ml hoje`}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 ease-(--ease-glass)"
                  style={{ width: `${width}%` }}
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
                {quickAmounts.map((amount) => (
                  <form key={amount} action={addHydration}>
                    <input type="hidden" name="amount_ml" value={amount} />
                    <input type="hidden" name="lista" value={lista} />
                    <Button type="submit" variant="outline" className="w-full">
                      + {amount} ml
                    </Button>
                  </form>
                ))}
              </div>
            </section>
            <section className="panel grid min-w-0 gap-4">
              <h2 className="section-title">{editing ? "Editar volume" : "Outro volume"}</h2>
              {editing ? (
                <Button asChild variant="outline">
                  <Link href={listHref(lista)}>Cancelar</Link>
                </Button>
              ) : null}
              <HydrationForm key={defaults.id || "novo"} defaults={defaults} />
            </section>
          </>
        }
      >
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">Histórico</h2>
            <SegmentedNav
              label="Período"
              items={[
                { href: "/hidratacao", label: "Hoje", selected: lista === "hoje" },
                { href: "/hidratacao?lista=tudo", label: "Tudo", selected: lista === "tudo" },
              ]}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState title="Nenhum volume neste período" description="Os copos que você registrar aparecem aqui." />
          ) : (
            <ul className="record-list">
              {rows.map((row) => (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-heading text-xl leading-none">{row.amount_ml} ml</p>
                    <p className="mt-1.5 text-sm text-muted-foreground">{formatDateTimeLabel(row.recorded_at, timeZone)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={listHref(lista, row.id)}>Editar</Link>
                    </Button>
                    <ConfirmDelete action={deleteHydration} id={row.id} question="Apagar este volume?" fields={{ lista }} />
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

export default function HidratacaoPage({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; editar?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <HidratacaoContent searchParams={searchParams} />
    </Suspense>
  );
}
