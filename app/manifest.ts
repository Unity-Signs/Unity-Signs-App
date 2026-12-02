import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Unity Signs",
    short_name: "Unity Signs",
    description: "Communiquer plus facilement grâce à la langue des signes française (LSF).",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F8F4",
    theme_color: "#18332D",
    icons: [
      { src: "/icons/unity-signs.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/unity-signs.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
