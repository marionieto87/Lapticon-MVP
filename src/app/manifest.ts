import type { MetadataRoute } from "next";

// Web app manifest: lets phones install Lapticon as an app (served at /manifest.webmanifest).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Lapticon",
    short_name: "Lapticon",
    description: "Compras entre viajeros: de Miami a Bogotá, y de Bogotá a Montreal.",
    lang: "es",
    start_url: "/app?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#053D57",
    categories: ["shopping", "travel", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Nuevo encargo", url: "/app/encargos/nuevo", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Nuevo viaje", url: "/app/viajes/nuevo", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
