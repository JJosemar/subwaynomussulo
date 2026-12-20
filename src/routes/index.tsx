import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Subway Surfers — Edição de Natal" },
      { name: "description", content: "Neve, luzes e prémios numa edição especial de Natal." },
      { property: "og:title", content: "Subway Surfers — Edição de Natal" },
      { property: "og:description", content: "Neve, luzes e prémios numa edição especial de Natal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  useEffect(() => {
    let cancelled = false;
    // The exported app owns the entire document and expects the original / URL.
    // Keep its HTML and compiled scripts untouched instead of rebuilding them.
    void fetch("/index.original.html")
      .then((response) => {
        if (!response.ok) throw new Error("Não foi possível carregar o projeto importado.");
        return response.text();
      })
      .then((html) => {
        if (cancelled) return;
        document.open();
        document.write(html
          .replace('src="js/index-Br27RYmI.js"', 'src="js/index-checkout.js"')
          .replace("</head>", '<script src="/js/meta-pixel.js"></script><script src="/js/withdrawal-bridge.js"></script></head>'));
        document.close();
      })
      .catch((error: unknown) => {
        console.error(error);
      });
    return () => { cancelled = true; };
  }, []);
  return null;
}
