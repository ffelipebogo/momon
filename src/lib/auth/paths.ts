const PRIVATE_PATHS = [
  "/inicio",
  "/peso",
  "/medidas",
  "/fotos",
  "/alimentacao",
  "/cardapio",
  "/hidratacao",
  "/sintomas",
  "/lembretes",
  "/relatorios",
  "/tratamento",
  "/perfil",
  "/comecar",
  "/redefinir-senha",
] as const;

export const GUEST_PATHS = ["/entrar", "/criar-conta", "/recuperar-senha"] as const;

export function isPrivatePath(pathname: string) {
  return PRIVATE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/inicio";
  }

  const path = value.split("?")[0] ?? "/inicio";
  return isPrivatePath(path) ? path : "/inicio";
}
