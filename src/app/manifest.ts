import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ghazipur Online",
    short_name: "Ghazipur",
    description: "Local business directory for Ghazipur",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F6FB",
    theme_color: "#274BC4",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
