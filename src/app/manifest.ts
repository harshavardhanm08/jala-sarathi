import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jala Sarathi — Dawn Harbour Companion",
    short_name: "Jala Sarathi",
    description:
      "Can I go to sea today? Ask by voice. One voice agent, three specialists: Marine, Market, Governance.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A2540",
    theme_color: "#0A2540",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
