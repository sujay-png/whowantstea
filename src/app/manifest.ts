import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Office apps",
    short_name: "Office apps",
    start_url: "/",
    display: "standalone",
    background_color: "#a5d8e1",
    theme_color: "#a5d8e1",
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
