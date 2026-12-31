import { cn } from "@/lib/utils";
import { PauseIcon, PlayIcon } from "lucide-react";
import { useState } from "react";

/**
 * Cinta del stack: los nombres de tecnología que un reclutador busca con la
 * vista, en movimiento continuo. El track es decorativo (el stack completo
 * está en su sección), por eso se oculta a lectores de pantalla; el botón de
 * pausa sí queda disponible para quien necesite detener el movimiento.
 */
export function DataTicker({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  // La cinta se duplica para que el desplazamiento sea continuo.
  const track = [...items.map((item) => `a:${item}`), ...items.map((item) => `b:${item}`)];

  return (
    <div className="border-border relative overflow-hidden border-y">
      <div className="ticker-mask">
        <div className={cn("ticker-track py-4", paused && "ticker-paused")} aria-hidden>
          {track.map((key) => (
            <span key={key} className="flex shrink-0 items-center gap-6 px-3">
              <span className="font-display text-muted-foreground/80 text-xl font-medium tracking-[-0.01em] whitespace-nowrap sm:text-2xl">
                {key.slice(2)}
              </span>
              <span className="text-primary text-sm">✦</span>
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
        aria-label={paused ? "Reanudar cinta de tecnologías" : "Pausar cinta de tecnologías"}
        title={paused ? "Reanudar" : "Pausar"}
        className="ticker-control border-border bg-background/90 text-muted-foreground hover:text-foreground hover:border-primary focus-visible:ring-ring absolute top-1/2 right-3 z-10 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center border backdrop-blur focus-visible:ring-1 focus-visible:outline-none"
      >
        {paused ? <PlayIcon className="h-3.5 w-3.5" aria-hidden /> : <PauseIcon className="h-3.5 w-3.5" aria-hidden />}
      </button>
    </div>
  );
}
