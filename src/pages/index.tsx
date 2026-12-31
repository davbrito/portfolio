import { getMeta } from "@/components/head";
import { LandingPage } from "@/components/pages/landing/landing-page";
import { getPortfolioData } from "@/data/portfolio";
import { setupObfuscatedLinks } from "@/lib/obfuscation";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  ssr: true,

  head: ({ loaderData }) => {
    if (!loaderData) {
      return getMeta({ title: "Portafolio" });
    }

    const { profile, siteUrl } = loaderData.data;
    const canonicalBase = siteUrl.replace(/\/$/, "");
    const title = `${profile.name} — ${profile.title}`;
    const description =
      profile.brief || `${profile.title} con ${profile.experience} de experiencia. ${profile.description}`.trim();
    const url = `${canonicalBase}/`;
    const image = `${canonicalBase}/og-image.png`;

    const sameAs = [profile.githubUrl, profile.linkedinUrl].filter((value): value is string => Boolean(value));

    return getMeta({
      title,
      description,
      url,
      image,
      imageAlt: `${profile.name} — ${profile.title}`,
      type: "profile",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Person",
        name: profile.name,
        jobTitle: profile.title,
        description: profile.brief || profile.description,
        url,
        image,
        // El email no va en JSON-LD: en la página se publica ofuscado para evitar spam.
        address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location } : undefined,
        sameAs,
        knowsAbout: loaderData.data.technologies.flatMap((group) => group.skills.map((skill) => skill.name)),
      },
    });
  },
  loader: async () => {
    const data = await getPortfolioData();
    if (!data || !data.profile.active) {
      console.error({ message: "Profile is not active or not found." });
      throw notFound();
    }
    return { data };
  },
  component: Index,
});

function Index() {
  const { data } = Route.useLoaderData();

  useEffect(() => {
    const run = () => setupObfuscatedLinks(data.obKey);
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(run);
      return () => cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 0);
    return () => window.clearTimeout(id);
  }, [data.obKey]);

  return <LandingPage data={data} />;
}
