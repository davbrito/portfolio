import { getStorageObject } from "@/lib/storage";
import { createFileRoute } from "@tanstack/react-router";
import sharp from "sharp";

const ALLOWED_FORMATS = new Set(["avif", "webp", "jpeg"]);
const MIN_WIDTH = 32;
const MAX_WIDTH = 1600;

function parseTransform(searchParams: URLSearchParams) {
  const rawWidth = searchParams.get("w");
  const rawFormat = searchParams.get("f");
  if (!rawWidth || !rawFormat || !ALLOWED_FORMATS.has(rawFormat)) return null;

  const width = Number(rawWidth);
  if (!Number.isInteger(width) || width < MIN_WIDTH || width > MAX_WIDTH) return null;

  return { width, format: rawFormat as "avif" | "webp" | "jpeg" };
}

export const Route = createFileRoute("/profile/assets/$")({
  server: {
    handlers: {
      async GET({ request, params }: { request: Request; params: { _splat?: string } }) {
        const filename = params._splat || new URL(request.url).pathname.replace(/^\/profile\/assets\/?/, "");

        if (!filename) {
          return new Response("Asset not found", { status: 404 });
        }

        const upstream = await getStorageObject(`profile/assets/${filename}`);
        if (!upstream.ok || !upstream.body) {
          return new Response("Asset not found", { status: 404 });
        }

        const contentType = upstream.headers.get("Content-Type") || "application/octet-stream";
        const transform = parseTransform(new URL(request.url).searchParams);

        if (transform && contentType.startsWith("image/") && !contentType.includes("svg")) {
          try {
            const original = Buffer.from(await upstream.arrayBuffer());
            const output = await sharp(original)
              .rotate()
              .resize({ width: transform.width, withoutEnlargement: true })
              .toFormat(transform.format, transform.format === "avif" ? { quality: 55, effort: 4 } : undefined)
              .toBuffer();

            return new Response(new Uint8Array(output), {
              headers: {
                "Content-Type": `image/${transform.format}`,
                "Content-Length": String(output.byteLength),
                "Cache-Control": "public, max-age=31536000, immutable",
              },
            });
          } catch (error) {
            console.error("Asset transform failed, serving original:", error);
          }
        }

        const contentLength = upstream.headers.get("Content-Length");

        return new Response(upstream.body, {
          headers: {
            "Content-Type": contentType,
            ...(contentLength ? { "Content-Length": contentLength } : {}),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
