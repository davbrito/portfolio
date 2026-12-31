import { CvDownloadButton } from "@/components/pages/landing/cv-download";
import type { Profile } from "@/data/portfolio";
import { MenuIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/**
 * Barra superior: identidad, navegación y la acción que más busca un
 * reclutador —el CV— siempre a la vista.
 */
export function TelemetryBar({ navItems, profile }: { navItems: NavItem[]; profile: Profile }) {
  return (
    <header className="bg-background/80 border-border sticky top-0 z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#inicio" className="group flex min-w-0 items-center gap-3" aria-label={`${profile.name}, inicio`}>
          <span className="border-primary text-primary group-hover:bg-primary group-hover:text-primary-foreground font-display inline-flex h-8 w-8 shrink-0 items-center justify-center border text-sm font-bold transition-colors">
            {initials(profile.name)}
          </span>
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="font-display text-foreground truncate text-sm font-semibold">{profile.name}</span>
            <span className="text-muted-foreground truncate text-xs">{profile.title}</span>
          </span>
        </a>

        <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="pressable text-muted-foreground hover:text-foreground focus-visible:ring-ring px-3 py-2 text-sm focus-visible:ring-1 focus-visible:outline-none"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <CvDownloadButton
            label="Descargar CV"
            shortLabel="CV"
            variant="default"
            className="bg-primary text-primary-foreground hover:bg-primary/85 h-9 rounded-none px-3 text-sm font-medium"
          />
          <details className="group relative md:hidden">
            <summary
              aria-label="Abrir menú de navegación"
              className="border-border text-foreground hover:border-primary hover:text-primary inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center border focus-visible:ring-1 focus-visible:outline-none [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon className="h-4 w-4" aria-hidden />
            </summary>
            <nav
              aria-label="Secciones"
              className="border-border bg-background absolute top-full right-0 mt-1 w-56 border shadow-lg"
            >
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className="text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring block px-4 py-2.5 text-sm focus-visible:ring-1 focus-visible:outline-none"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </details>
        </div>
      </div>

      {/* Progreso de lectura: 1px, acento eléctrico */}
      <div className="scroll-progress-bar bg-primary absolute inset-x-0 bottom-0 h-px origin-left" aria-hidden />
    </header>
  );
}
