import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guitare",
    short_name: "Guitare",
    description: "Mon carnet de guitare : morceaux du jour, apprentissage et bibliothèque.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#00353f",
    theme_color: "#00353f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
