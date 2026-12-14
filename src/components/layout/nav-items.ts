import {
  Activity,
  Bell,
  BookOpen,
  Droplet,
  FileText,
  House,
  Pill,
  Scale,
  UserRound,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: "/inicio" | "/peso" | "/alimentacao" | "/tratamento" | "/perfil";
  label: string;
  short: string;
  icon: LucideIcon;
  /** Páginas ligadas a este destino: a barra mostra o destino como o lugar atual. */
  section?: readonly string[];
};

export type SecondaryNavItem = {
  href: "/hidratacao" | "/sintomas" | "/cardapio" | "/lembretes" | "/relatorios";
  label: string;
  icon: LucideIcon;
};

export const navItems: NavItem[] = [
  { href: "/inicio", label: "Início", short: "Início", icon: House, section: ["/sintomas", "/relatorios"] },
  { href: "/tratamento", label: "Tratamento", short: "Dose", icon: Pill },
  { href: "/alimentacao", label: "Alimentação", short: "Comer", icon: Utensils, section: ["/hidratacao", "/cardapio"] },
  { href: "/peso", label: "Progresso", short: "Progresso", icon: Scale },
  { href: "/perfil", label: "Perfil", short: "Perfil", icon: UserRound, section: ["/lembretes"] },
];

/** Só na barra lateral do desktop. No celular, essas páginas continuam ligadas pelo início, pela alimentação e pelo perfil. */
export const secondaryNavItems: SecondaryNavItem[] = [
  { href: "/hidratacao", label: "Água", icon: Droplet },
  { href: "/sintomas", label: "Sintomas", icon: Activity },
  { href: "/cardapio", label: "Cardápio", icon: BookOpen },
  { href: "/lembretes", label: "Lembretes", icon: Bell },
  { href: "/relatorios", label: "Relatório", icon: FileText },
];

export function activeNavIndex(pathname: string) {
  return navItems.findIndex(
    (item) => item.href === pathname || (item.section ?? []).some((path) => pathname === path),
  );
}
