import { cn } from "@/lib/utils";
import { DownloadIcon } from "lucide-react";

export type CvLanguage = "es" | "en";

interface CvDownloadButtonProps {
  label: string;
  /** Etiqueta corta para móvil (p. ej. "CV"). */
  shortLabel?: string;
  className?: string;
  variant?: "default" | "outline";
  showEnglish?: boolean;
}

const CURRICULUM_URL = "/curriculum.pdf";

/**
 * Descarga directa del CV en un clic. El español es la acción principal y el
 * inglés queda como enlace secundario; sin diálogo ni selector intermedio.
 */
export function CvDownloadButton({
  label,
  shortLabel = label,
  className,
  variant = "outline",
  showEnglish = true,
}: CvDownloadButtonProps) {
  return (
    <span className="inline-flex items-stretch">
      <a
        href={`${CURRICULUM_URL}?lang=es`}
        download="CV-David-Brito-ES.pdf"
        className={cn(
          "pressable focus-visible:ring-ring inline-flex items-center justify-center gap-2 rounded-none text-sm font-medium focus-visible:ring-1 focus-visible:ring-offset-2 focus-visible:outline-none",
          variant === "default"
            ? "bg-primary text-primary-foreground hover:bg-primary/85"
            : "border-border text-foreground hover:border-primary hover:text-primary border",
          className,
        )}
      >
        <DownloadIcon className="h-4 w-4" aria-hidden />
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{label}</span>
      </a>
      {showEnglish ? (
        <a
          href={`${CURRICULUM_URL}?lang=en`}
          download="CV-David-Brito-EN.pdf"
          aria-label="Descargar CV en inglés"
          title="CV en inglés"
          className="pressable text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex items-center px-2 font-mono text-[11px] tracking-[0.12em] uppercase focus-visible:ring-1 focus-visible:outline-none"
        >
          EN
        </a>
      ) : null}
    </span>
  );
}
