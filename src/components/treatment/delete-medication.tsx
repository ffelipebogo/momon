"use client";

import { ConfirmDelete } from "@/components/confirm-delete";
import { deleteMedication } from "@/features/treatment/actions";

export function DeleteMedication({ id }: { id: string }) {
  return <ConfirmDelete action={deleteMedication} id={id} question="Apagar este medicamento?" />;
}
