import Link from "next/link";
import { Lock, NotebookPen, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";

const points = [
  {
    icon: NotebookPen,
    title: "Só o que você anota",
    text: "Gráficos e resumos nascem dos seus registros. Sem número inventado para preencher a tela.",
  },
  {
    icon: Lock,
    title: "Uma conta, os seus dados",
    text: "Cada pessoa vê apenas o próprio diário. Nada é público e nada é compartilhado.",
  },
  {
    icon: ShieldCheck,
    title: "Registro, não recomendação",
    text: "O Momon não indica medicamento, dose, dieta ou diagnóstico.",
  },
];

/** Ilustração do diário: a mesma linguagem de vidro do app, sem dado de ninguém. */
function DiaryPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md select-none lg:mx-0">
      <div className="glass-float rounded-3xl p-6">
        <p className="eyebrow">Próxima aplicação</p>
        <p className="mt-4 font-heading text-5xl leading-none tracking-tight">em 2 dias</p>
        <p className="mt-3 text-sm text-muted-foreground">Pela frequência que você anotou.</p>
        <div className="mt-6 flex gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <span key={day} className={`h-2 flex-1 rounded-full ${day <= 5 ? "bg-primary" : "bg-primary/18"}`} />
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <p className="text-sm text-muted-foreground">Água</p>
          <p className="mt-2 font-heading text-3xl leading-none">1.250<span className="ml-1 text-base text-muted-foreground">ml</span></p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/[0.07]">
            <div className="h-full w-3/5 rounded-full bg-primary" />
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="text-sm text-muted-foreground">Peso</p>
          <svg viewBox="0 0 120 44" className="mt-3 h-11 w-full text-primary">
            <path d="M4 8 C 30 12, 44 18, 62 22 S 96 34, 116 38" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="116" cy="38" r="4" fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <PublicHeader />
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-5 pt-14 pb-20 outline-none md:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="enter">
            <p className="eyebrow text-primary">Diário pessoal</p>
            <h1 className="mt-5 font-heading text-[2.75rem] leading-[1.04] tracking-tight md:text-7xl">
              Acompanhe o que é seu, com calma.
            </h1>
            <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted-foreground">
              Dose, alimentação, progresso e sintomas. Um lugar privado para registrar, sem recomendações e sem plateia.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/criar-conta">Criar conta</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <Link href="/entrar">Entrar</Link>
              </Button>
            </div>
            <p className="mt-5 max-w-prose text-sm leading-relaxed text-muted-foreground">
              No celular, o navegador pode colocar o Momon na tela de início. O diário não é gravado no aparelho.
            </p>
          </div>
          <div className="enter [animation-delay:120ms]">
            <DiaryPreview />
          </div>
        </div>

        <ul className="mt-24 grid gap-4 md:grid-cols-3">
          {points.map((point) => {
            const Icon = point.icon;
            return (
              <li key={point.title} className="panel">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary ring-1 ring-inset ring-primary/20">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-5 font-heading text-xl leading-snug">{point.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-12 text-center text-sm leading-relaxed text-muted-foreground">
          O Momon não diagnostica, não prescreve e não substitui orientação profissional.
        </p>
      </main>
    </>
  );
}
