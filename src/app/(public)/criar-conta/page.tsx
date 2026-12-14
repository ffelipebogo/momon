import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/auth-frame";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Criar conta",
  robots: { index: false, follow: false },
};

export default function CriarContaPage() {
  return (
    <AuthFrame
      title="Criar conta"
      description="Um diário privado. Sem recomendação e sem plateia."
      footer={
        <Link href="/entrar" className="text-link">
          Já tenho conta
        </Link>
      }
    >
      <SignupForm />
    </AuthFrame>
  );
}
