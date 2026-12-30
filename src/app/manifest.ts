import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hopebait — Good News Worth Scrolling",
    short_name: "Hopebait",
    description:
      "An endless, non-commercial feed of real, source-linked positive stories. Bait the curiosity, never lie.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#12100e",
    theme_color: "#12100e",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
