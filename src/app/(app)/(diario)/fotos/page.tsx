import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { RelatedLinks } from "@/components/layout/related-links";
import { PageHeader } from "@/components/page-header";
import { ConfirmDelete } from "@/components/confirm-delete";
import { ProgressPhotoForm } from "@/components/progress/extra-forms";
import { deleteProgressPhoto } from "@/features/progress/actions";
import { ACCOUNT_TIMEZONE, formatDateTimeLabel } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Fotos",
};

async function FotosContent() {
  const { supabase } = await requireUser();
  const timeZone = ACCOUNT_TIMEZONE;
  const result = await supabase
    .from("progress_photos")
    .select("id, photo_path, recorded_at")
    .order("recorded_at", { ascending: false });
  const missing = ["PGRST204", "42703", "42P01", "PGRST205"].includes(result.error?.code ?? "");
  const progressPhotos = missing
    ? []
    : await Promise.all(
        (result.data ?? []).map(async (photo) => {
          const signed = await supabase.storage.from("progress-photos").createSignedUrl(photo.photo_path, 60 * 30);
          return { ...photo, photoUrl: signed.data?.signedUrl ?? null };
        }),
      );

  return (
    <>
      <PageHeader title="Fotos" description="Fotos de progresso que você guarda nesta conta." />
      <RelatedLinks
        links={[
          { href: "/peso", label: "Peso" },
          { href: "/medidas", label: "Medidas" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:items-start">
        <section className="panel grid min-w-0 gap-4">
          <h2 className="section-title">Nova foto</h2>
          {missing ? (
            <p role="alert" className="text-sm text-destructive">
              As fotos entram depois da migration nova.
            </p>
          ) : (
            <ProgressPhotoForm />
          )}
        </section>

        <section className="min-w-0">
          <h2 className="section-title mb-4">Histórico</h2>
          {missing ? null : progressPhotos.length === 0 ? (
            <EmptyState
              title="Nenhuma foto registrada"
              description="As fotos aparecem aqui depois do primeiro envio."
            />
          ) : (
            <ul className="record-list">
              {progressPhotos.map((photo) => (
                <li key={photo.id} className="py-5">
                  <p className="text-sm text-muted-foreground">
                    {formatDateTimeLabel(photo.recorded_at, timeZone)}
                  </p>
                  {photo.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo.photoUrl} alt="Foto de progresso" className="mt-3 max-h-64 rounded-xl" />
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      A foto está guardada, mas não deu para abrir agora.
                    </p>
                  )}
                  <div className="mt-3">
                    <ConfirmDelete action={deleteProgressPhoto} id={photo.id} question="Apagar esta foto?" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function FotosPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <FotosContent />
    </Suspense>
  );
}
