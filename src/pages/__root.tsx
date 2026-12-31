import { ErrorPage } from "@/components/error-page";
import globalCss from "@/styles/global.css?url";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Hydrate } from "@tanstack/react-start";
import { idle } from "@tanstack/react-start/hydration";
import { Analytics } from "@vercel/analytics/react";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        name: "description",
        content:
          "Portafolio profesional - Desarrollador fullstack con experiencia en TypeScript, React, Node.js y más. Explora mis proyectos, habilidades y experiencia profesional.",
      },
      { title: "Portafolio" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: globalCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  headers: () => ({
    "X-Frame-Options": "SAMEORIGIN",
    "Content-Security-Policy": "frame-ancestors 'self'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cross-Origin-Opener-Policy": "same-origin",
  }),
  shellComponent: SiteLayout,
  errorComponent: ErrorPage,
});

function SiteLayout() {
  return (
    <html lang="es" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
        {import.meta.env.PROD && (
          <Hydrate when={idle()}>
            <Analytics />
          </Hydrate>
        )}
      </body>
    </html>
  );
}
