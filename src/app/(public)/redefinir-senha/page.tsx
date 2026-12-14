import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/auth-frame";
import { ResetForm } from "@/components/auth/reset-form";

export const metadata: Metadata = {
  title: "Nova senha",
  robots: { index: false, follow: false },
};

export default function RedefinirSenhaPage() {
  return (
    <AuthFrame
      title="Nova senha"
      description="Escolha uma senha de pelo menos 8 caracteres."
      footer={
        <Link href="/recuperar-senha" className="text-link">
          Pedir outro link
        </Link>
      }
    >
      <ResetForm />
    </AuthFrame>
  );
}
