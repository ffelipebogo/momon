"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmDelete({
  action,
  id,
  question,
  fields,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  question: string;
  fields?: Record<string, string>;
}) {
  const [confirming, setConfirming] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const questionId = `confirmar-${id}`;

  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    const timer = window.setTimeout(() => {
      if (confirming) panelRef.current?.focus();
      else openRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  if (!confirming) {
    return (
      <Button ref={openRef} type="button" variant="ghost" onClick={() => setConfirming(true)}>
        Excluir
      </Button>
    );
  }

  return (
    <form
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby={questionId}
      action={action}
      className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 outline-none"
    >
      <input type="hidden" name="id" value={id} />
      {Object.entries(fields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <p id={questionId} className="text-sm text-muted-foreground">
        {question}
      </p>
      <Button type="submit" variant="destructive">
        Apagar
      </Button>
      <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
        Cancelar
      </Button>
    </form>
  );
}
