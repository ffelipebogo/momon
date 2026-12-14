import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { FoodForm, type FoodFormDefaults } from "@/components/food/food-form";
import { RelatedLinks } from "@/components/layout/related-links";
import { SegmentedNav } from "@/components/layout/segmented-nav";
import { Workspace } from "@/components/layout/workspace";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { deleteFood } from "@/features/food/actions";
import { labelOf, mealTypes } from "@/lib/diary-labels";

import { ACCOUNT_TIMEZONE, calendarDateKey, dayRangeIso, formatDateTimeLabel, formatDateTimeLocal } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Alimentação",
};

type FoodRow = {
  id: string;
  meal_type: string;
  description: string;
  quantity: string | null;
  calories: number | string | null;
  protein_g: number | string | null;
  carbohydrates_g: number | string | null;
  fats_g: number | string | null;
  recorded_at: string;
  photo_path?: string | null;
  nutrition_estimate?: boolean | null;
  photoUrl?: string | null;
};

function decimalInput(value: number | string | null | undefined) {
  if (value == null || value === "") return "";
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, useGrouping: false }).format(number);
}

function formatDay(dateKey: string) {
  const [year, month, day] = dateKey.split("-");
  return `${day}/${month}/${year}`;
}

function asNumber(value: number | string | null) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function informedSum(rows: FoodRow[], key: "calories" | "protein_g" | "carbohydrates_g" | "fats_g") {
  const values = rows.flatMap((row) => {
    const number = asNumber(row[key]);
    return number === null ? [] : [number];
  });
  if (values.length === 0) return null;
  return { sum: values.reduce((total, value) => total + value, 0), informed: values.length, total: rows.length };
}

function summaryText(rows: FoodRow[], key: "calories" | "protein_g" | "carbohydrates_g" | "fats_g", unit: string, empty: string) {
  const sum = informedSum(rows, key);
  if (!sum) return empty;
  const amount = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(sum.sum);
  if (sum.informed === sum.total) return `${amount} ${unit}.`;
  return `${amount} ${unit}, em ${sum.informed} de ${sum.total} refeições.`;
}

function listHref(lista: string, day: string, editId?: string) {
  const params = new URLSearchParams();
  if (lista === "tudo") params.set("lista", "tudo");
  else if (day) params.set("dia", day);
  if (editId) params.set("editar", editId);
  const query = params.toString();
  return query ? `/alimentacao?${query}` : "/alimentacao";
}

async function AlimentacaoContent({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; dia?: string; editar?: string }>;
}) {
  const params = await searchParams;
  const lista = params.lista === "tudo" ? "tudo" : "dia";
  const editId =
    params.editar && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.editar)
      ? params.editar
      : null;
  const { supabase } = await requireUser();
  const timeZone = ACCOUNT_TIMEZONE;
  const today = calendarDateKey(new Date(), timeZone);
  const day = lista === "dia" && params.dia && /^\d{4}-\d{2}-\d{2}$/.test(params.dia) ? params.dia : today;
  const range = dayRangeIso(lista === "tudo" ? today : day, timeZone);
  const columns = "id, meal_type, description, quantity, calories, protein_g, carbohydrates_g, fats_g, recorded_at";
  const withPhoto = `${columns}, photo_path, nutrition_estimate`;

  let history = supabase.from("food_records").select(withPhoto).order("recorded_at", { ascending: false });
  if (lista !== "tudo" && range) history = history.gte("recorded_at", range.start).lt("recorded_at", range.end);
  const loadedHistory = await history;
  const photosMissing = loadedHistory.error?.code === "42703";
  const historyRows = photosMissing
    ? await (async () => {
        let fallback = supabase.from("food_records").select(columns).order("recorded_at", { ascending: false });
        if (lista !== "tudo" && range) fallback = fallback.gte("recorded_at", range.start).lt("recorded_at", range.end);
        const result = await fallback;
        return result.data;
      })()
    : loadedHistory.data;
  const editingResult = editId
    ? await supabase.from("food_records").select(photosMissing ? columns : withPhoto).eq("id", editId).maybeSingle()
    : { data: null };

  const rows = await Promise.all(
    ((historyRows ?? []) as FoodRow[]).map(async (row) => {
      if (!row.photo_path) return row;
      const signed = await supabase.storage.from("meal-photos").createSignedUrl(row.photo_path, 60 * 30);
      return { ...row, photoUrl: signed.data?.signedUrl ?? null };
    }),
  );
  const editing = (editingResult.data ?? null) as FoodRow | null;
  const summaryRows =
    lista === "tudo" && range
      ? rows.filter((row) => row.recorded_at >= range.start && row.recorded_at < range.end)
      : rows;
  const defaults: FoodFormDefaults = editing
    ? {
        id: editing.id,
        meal_type: editing.meal_type,
        description: editing.description,
        quantity: editing.quantity ?? "",
        calories: decimalInput(editing.calories),
        protein_g: decimalInput(editing.protein_g),
        carbohydrates_g: decimalInput(editing.carbohydrates_g),
        fats_g: decimalInput(editing.fats_g),
        recorded_at: formatDateTimeLocal(editing.recorded_at, timeZone),
        lista,
        dia: day,
      }
    : {
        id: "",
        meal_type: "breakfast",
        description: "",
        quantity: "",
        calories: "",
        protein_g: "",
        carbohydrates_g: "",
        fats_g: "",
        recorded_at: formatDateTimeLocal(new Date().toISOString(), timeZone),
        lista,
        dia: day,
      };

  return (
    <>
      <PageHeader
        title="Alimentação"
        description="O que você comeu, na sua descrição. Calorias e proteína só entram se você informar, ou se a análise da foto preencher um campo vazio. Estimativa não é medição."
      />
      <RelatedLinks
        links={[
          { href: "/hidratacao", label: "Água do dia" },
          { href: "/cardapio", label: "Cardápio" },
        ]}
      />
      <Workspace
        compose={
          <section className="panel stack-fields min-w-0">
            <h2 className="section-title">{editing ? "Editar refeição" : "Nova refeição"}</h2>
            {editing ? (
              <Button asChild variant="outline">
                <Link href={listHref(lista, day)}>Cancelar</Link>
              </Button>
            ) : null}
            <FoodForm key={defaults.id || "nova"} defaults={defaults} />
          </section>
        }
      >
        <section className="panel grid min-w-0 gap-3">
          <h2 className="section-title">Resumo de {formatDay(lista === "tudo" ? today : day)}</h2>
          <ul className="grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li>{summaryText(summaryRows, "calories", "kcal informadas", "Nenhuma caloria informada neste dia.")}</li>
            <li>{summaryText(summaryRows, "protein_g", "g de proteína informados", "Nenhuma proteína informada neste dia.")}</li>
            <li>{summaryText(summaryRows, "carbohydrates_g", "g de carboidrato informados", "Nenhum carboidrato informado neste dia.")}</li>
            <li>{summaryText(summaryRows, "fats_g", "g de gordura informados", "Nenhuma gordura informada neste dia.")}</li>
          </ul>
        </section>
        <section>
          <div className="mb-5 grid gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="section-title">Histórico</h2>
              <SegmentedNav
                label="Período"
                items={[
                  { href: "/alimentacao", label: "Hoje", selected: lista === "dia" && day === today },
                  { href: "/alimentacao?lista=tudo", label: "Tudo", selected: lista === "tudo" },
                ]}
              />
            </div>
            <form action="/alimentacao" className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div className="grid min-w-0 gap-2.5">
                <label htmlFor="dia" className="text-sm font-medium">
                  Dia específico
                </label>
                <input id="dia" name="dia" type="date" defaultValue={day} className="field max-w-full min-w-0" />
              </div>
              <Button type="submit" variant="outline" className="sm:mb-px">
                Ver o dia
              </Button>
            </form>
          </div>
          {rows.length === 0 ? (
            <EmptyState title="Nenhuma refeição neste período" description="Café da manhã, almoço, jantar e lanches aparecem aqui." />
          ) : (
            <ul className="record-list">
              {rows.map((row) => {
                const nutrition = [
                  asNumber(row.calories) !== null ? `${decimalInput(row.calories)} kcal` : null,
                  asNumber(row.protein_g) !== null ? `${decimalInput(row.protein_g)} g de proteína` : null,
                  asNumber(row.carbohydrates_g) !== null ? `${decimalInput(row.carbohydrates_g)} g de carboidrato` : null,
                  asNumber(row.fats_g) !== null ? `${decimalInput(row.fats_g)} g de gordura` : null,
                ].filter(Boolean);
                return (
                  <li key={row.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="eyebrow">{labelOf(mealTypes, row.meal_type)}</p>
                      <p className="text-sm text-muted-foreground">{formatDateTimeLabel(row.recorded_at, timeZone)}</p>
                    </div>
                    <p className="mt-1.5 font-medium">{row.description}</p>
                    {row.quantity ? <p className="mt-1 text-sm">{row.quantity}</p> : null}
                    {nutrition.length > 0 ? (
                      <p className="mt-2 text-sm">
                        {nutrition.join(" · ")}
                        {row.nutrition_estimate ? ". Estimativa da foto, não é medição." : ""}
                      </p>
                    ) : null}
                    {row.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row.photoUrl} alt="Foto da refeição" className="mt-3 max-h-48 rounded-xl" />
                    ) : row.photo_path ? (
                      <p className="mt-2 text-sm text-muted-foreground">Foto guardada. Sem estimativa: a análise de imagem não está ligada.</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button asChild variant="outline">
                        <Link href={listHref(lista, day, row.id)}>Editar</Link>
                      </Button>
                      <ConfirmDelete action={deleteFood} id={row.id} question="Apagar esta refeição?" fields={{ lista, dia: day }} />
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

export default function AlimentacaoPage({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string; dia?: string; editar?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <AlimentacaoContent searchParams={searchParams} />
    </Suspense>
  );
}

