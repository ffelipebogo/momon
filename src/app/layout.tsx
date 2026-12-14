import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { Providers } from "@/components/providers";
import { RegisterServiceWorker } from "@/components/pwa/register-service-worker";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-figtree",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-fraunces",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Momon",
    template: "%s · Momon",
  },
  description:
    "Diário pessoal de peso, alimentação, hidratação, medicamentos e sintomas.",
  applicationName: "Momon",
  appleWebApp: {
    capable: true,
    title: "Momon",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Momon",
    description:
      "Acompanhe o que é seu, com calma. Um diário privado, sem recomendações.",
    locale: "pt_BR",
    type: "website",
    siteName: "Momon",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F2EB" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1B18" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${figtree.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <div aria-hidden="true" className="ambient print:hidden" />
        <Providers>
          <RegisterServiceWorker />
          {children}
        </Providers>
      </body>
    </html>
  );
}
