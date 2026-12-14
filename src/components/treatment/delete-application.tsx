"use client";

import { ConfirmDelete } from "@/components/confirm-delete";
import { deleteApplication } from "@/features/treatment/actions";

export function DeleteApplication({ id, lista }: { id: string; lista: string }) {
  return (
    <ConfirmDelete
      action={deleteApplication}
      id={id}
      question="Apagar esta aplicação?"
      fields={{ lista }}
    />
  );
}
