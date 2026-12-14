export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-input/70 bg-card/40 px-7 py-14 text-center md:px-10 md:py-16">
      <p className="font-heading text-xl leading-tight">{title}</p>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
