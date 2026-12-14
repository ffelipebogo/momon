export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="enter mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 md:mb-12">
      <div className="max-w-prose">
        {eyebrow ? <p className="eyebrow mb-3.5">{eyebrow}</p> : null}
        <h1 className="font-heading text-[2.25rem] leading-[1.08] tracking-tight md:text-5xl md:leading-[1.05]">
          {title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground md:mt-5">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-2.5 print:hidden">{actions}</div> : null}
    </header>
  );
}
