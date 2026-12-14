import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/auth-frame";
import { ForgotForm } from "@/components/auth/forgot-form";

export const metadata: Metadata = {
  title: "Recuperar senha",
  robots: { index: false, follow: false },
};

export default function RecuperarSenhaPage() {
  return (
    <AuthFrame
      title="Recuperar senha"
      description="Enviamos um link se este e-mail tiver uma conta."
      footer={
        <Link href="/entrar" className="text-link">
          Voltar para entrar
        </Link>
      }
    >
      <ForgotForm />
    </AuthFrame>
  );
}
