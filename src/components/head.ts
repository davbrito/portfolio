interface MetaProps {
  title: string;
  description?: string;
  url?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "profile";
  jsonLd?: Record<string, unknown>;
}

export function getMeta(props: MetaProps) {
  const { title, description, url, image, imageAlt = title, type = "website", jsonLd } = props;

  const meta = [
    { title },
    ...(description
      ? [
          { name: "description", content: description },
          { property: "og:description", content: description },
          { name: "twitter:description", content: description },
        ]
      : []),
    { property: "og:title", content: title },
    { property: "og:type", content: type },
    { property: "og:locale", content: "es_VE" },
    { property: "og:site_name", content: "David Brito" },
    { name: "twitter:title", content: title },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    ...(url ? [{ property: "og:url", content: url }] : []),
    ...(image
      ? [
          { property: "og:image", content: image },
          { property: "og:image:width", content: "1200" },
          { property: "og:image:height", content: "630" },
          { property: "og:image:alt", content: imageAlt },
          { name: "twitter:image", content: image },
          { name: "twitter:image:alt", content: imageAlt },
        ]
      : []),
    ...(jsonLd ? [{ "script:ld+json": jsonLd }] : []),
  ];

  return {
    meta,
    links: url ? [{ rel: "canonical", href: url }] : [],
  };
}
