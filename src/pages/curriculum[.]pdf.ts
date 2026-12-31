import { validateTurnstileToken } from "@/lib/captcha";
import { checkRateLimit } from "@/lib/rate-limit";
import { getStorageObject } from "@/lib/storage";
import { createFileRoute } from "@tanstack/react-router";
import Negotiator from "negotiator";

const CURRICULUM_RATE_LIMIT = 20;
const CURRICULUM_RATE_WINDOW_MS = 10 * 60 * 1000;

const CURRICULUM_KEYS = {
  en: "current/cv-david-brito-en.pdf",
  es: "current/cv-david-brito-es-photo.pdf",
} as const;

function isCurriculumLanguage(value: string | null): value is keyof typeof CURRICULUM_KEYS {
  return value !== null && Object.hasOwn(CURRICULUM_KEYS, value);
}

/** El idioma elegido explícitamente (`?lang=`) manda; si no, se negocia con el navegador. */
function pickCurriculumKey(requested: string | null, acceptLanguage: string | null): string {
  if (isCurriculumLanguage(requested)) return CURRICULUM_KEYS[requested];

  const negotiator = new Negotiator({ headers: { "accept-language": acceptLanguage ?? "" } });
  const language = negotiator.language(["es", "en"]);
  return CURRICULUM_KEYS[language as keyof typeof CURRICULUM_KEYS] ?? CURRICULUM_KEYS.es;
}

export const Route = createFileRoute("/curriculum.pdf")({
  server: {
    handlers: {
      async GET({ request, context }) {
        const { searchParams } = new URL(request.url);

        const ip = context.ip ?? "unknown";
        const rate = await checkRateLimit(
          context.db,
          `curriculum:${ip}`,
          CURRICULUM_RATE_LIMIT,
          CURRICULUM_RATE_WINDOW_MS,
        );
        if (!rate.allowed) {
          return new Response("Demasiadas descargas. Intenta nuevamente en unos minutos.", {
            status: 429,
            headers: { "Retry-After": String(rate.retryAfterSeconds) },
          });
        }

        // Turnstile sigue siendo opcional: si el cliente envía un token lo
        // verificamos; el enlace directo queda protegido por el límite por IP.
        const token = searchParams.get("cf_turnstile_token");
        if (token) {
          const verification = await validateTurnstileToken(token, context.ip).catch(() => ({ success: false }));
          if (!verification.success) return new Response("Access denied.", { status: 403 });
        }

        const key = pickCurriculumKey(searchParams.get("lang"), request.headers.get("accept-language"));
        const language = key === CURRICULUM_KEYS.en ? "EN" : "ES";

        const upstream = await getStorageObject(key);
        if (!upstream.ok || !upstream.body) {
          return new Response("Curriculum not available.", { status: 502 });
        }

        const filename = `CV-David-Brito-${language}.pdf`;
        const contentLength = upstream.headers.get("Content-Length");

        return new Response(upstream.body, {
          headers: {
            "Content-Type": "application/pdf",
            ...(contentLength ? { "Content-Length": contentLength } : {}),
            "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
          },
        });
      },
    },
  },
});
