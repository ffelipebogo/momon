"use client";

import { Button } from "@/components/ui/button";

export function PrintReport() {
  return (
    <Button type="button" className="print:hidden" onClick={() => window.print()}>
      Imprimir ou salvar PDF
    </Button>
  );
}
