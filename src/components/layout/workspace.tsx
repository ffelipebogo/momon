/**
 * Duas colunas a partir de 1280px: o formulário de registro à esquerda e o resto à direita.
 * Abaixo disso, uma coluna, com o formulário primeiro.
 */
export function Workspace({
  compose,
  children,
}: {
  compose: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:items-start xl:gap-12">
      <div className="grid min-w-0 gap-7">{compose}</div>
      <div className="grid min-w-0 gap-10 xl:gap-12">{children}</div>
    </div>
  );
}
