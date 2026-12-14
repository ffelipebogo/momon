import { SkipLink } from "@/components/layout/skip-link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SkipLink />
      {children}
    </div>
  );
}
