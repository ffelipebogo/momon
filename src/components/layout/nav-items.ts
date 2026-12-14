import {
  Activity,
  Bell,
  BookOpen,
  Camera,
  Droplet,
  FileText,
  House,
  Pill,
  Ruler,
  Scale,
  UserRound,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type AppHref =
  | "/inicio"
  | "/tratamento"
  | "/alimentacao"
  | "/hidratacao"
  | "/sintomas"
  | "/peso"
  | "/medidas"
  | "/fotos"
  | "/cardapio"
  | "/relatorios"
  | "/lembretes"
  | "/perfil";

export type NavLink = {
  href: AppHref;
  label: string;
  short?: string;
  icon: LucideIcon;
};

export type NavGroup = {
  id: string;
  label: string | null;
  items: readonly NavLink[];
};

/** Todos os destinos do diário, agrupados para a lateral e o menu “Mais”. */
export const navGroups: readonly NavGroup[] = [
  {
    id: "hoje",
    label: null,
    items: [{ href: "/inicio", label: "Início", short: "Início", icon: House }],
  },
  {
    id: "registrar",
    label: "Registrar",
    items: [
      { href: "/tratamento", label: "Tratamento", short: "Dose", icon: Pill },
      { href: "/alimentacao", label: "Alimentação", short: "Comer", icon: Utensils },
      { href: "/hidratacao", label: "Água", short: "Água", icon: Droplet },
      { href: "/sintomas", label: "Sintomas", short: "Sintomas", icon: Activity },
      { href: "/peso", label: "Peso", short: "Peso", icon: Scale },
    ],
  },
  {
    id: "acompanhar",
    label: "Acompanhar",
    items: [
      { href: "/medidas", label: "Medidas", short: "Medidas", icon: Ruler },
      { href: "/fotos", label: "Fotos", short: "Fotos", icon: Camera },
      { href: "/cardapio", label: "Cardápio", short: "Cardápio", icon: BookOpen },
      { href: "/relatorios", label: "Relatório", short: "Relatório", icon: FileText },
    ],
  },
  {
    id: "conta",
    label: "Conta",
    items: [
      { href: "/lembretes", label: "Lembretes", short: "Lembretes", icon: Bell },
      { href: "/perfil", label: "Perfil", short: "Perfil", icon: UserRound },
    ],
  },
];

/** Atalhos da barra inferior no celular. O quinto abre o menu completo. */
export const bottomNavItems: readonly NavLink[] = [
  { href: "/inicio", label: "Início", short: "Início", icon: House },
  { href: "/tratamento", label: "Tratamento", short: "Dose", icon: Pill },
  { href: "/alimentacao", label: "Alimentação", short: "Comer", icon: Utensils },
  { href: "/peso", label: "Peso", short: "Peso", icon: Scale },
];

export function flatNavItems() {
  return navGroups.flatMap((group) => group.items);
}

export function isNavActive(pathname: string, href: AppHref) {
  return pathname === href;
}

export function bottomNavActiveIndex(pathname: string) {
  return bottomNavItems.findIndex((item) => item.href === pathname);
}
