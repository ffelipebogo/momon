"use client";

import { ConfirmDelete } from "@/components/confirm-delete";
import { deleteWeight } from "@/features/weight/actions";

export function DeleteWeight({ id }: { id: string }) {
  return <ConfirmDelete action={deleteWeight} id={id} question="Apagar este registro?" />;
}
