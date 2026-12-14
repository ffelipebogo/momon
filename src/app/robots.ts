import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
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
        "/entrar",
        "/criar-conta",
        "/recuperar-senha",
        "/redefinir-senha",
      ],
    },
  };
}
