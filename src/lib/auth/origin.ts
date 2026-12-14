import { headers } from "next/headers";

function configuredOrigin() {
  const value = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  return value || null;
}

/**
 * Origem canônica do app (e-mails de auth, metadata).
 * Em produção/preview na Vercel usa NEXT_PUBLIC_APP_URL para não cair em
 * host de deployment efêmero nem em localhost do Site URL do Supabase.
 */
export async function requestOrigin() {
  const configured = configuredOrigin();
  const onVercel = Boolean(process.env.VERCEL);

  if (onVercel && configured) {
    return configured;
  }

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";

  if (host) {
    const fromRequest = `${proto}://${host}`;
    // Em local, preferir o host da requisição (ex.: localhost:3000).
    if (!onVercel) return fromRequest;
    return configured ?? fromRequest;
  }

  return configured ?? "http://localhost:3000";
}
