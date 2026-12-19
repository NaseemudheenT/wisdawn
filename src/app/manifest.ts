import type { MetadataRoute } from "next";

/** Install Wisdawn as an app on phones, tablets and computers. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wisdawn",
    short_name: "Wisdawn",
    description: "Courses you learn by doing: languages, money, business, technology, space, oceans and more, with live classes and certificates.",
    id: "/",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#070d3d",
    theme_color: "#16228a",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Continue my course", url: "/home" },
      { name: "Live classes", url: "/live" },
      { name: "Smart board", url: "/board" },
    ],
  };
}
