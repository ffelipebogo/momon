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
    <div className="grid gap-12 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:items-start xl:gap-10">
      <div className="grid min-w-0 gap-6">{compose}</div>
      <div className="grid min-w-0 gap-12">{children}</div>
    </div>
  );
}
