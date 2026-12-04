import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — ${siteConfig.bnName}`,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/today",
    display: "standalone",
    background_color: "#f6f7fb",
    theme_color: "#1b2459",
    lang: "bn",
    // Lets an installed app receive a word shared from YouTube, Chrome or any other app.
    share_target: { action: "/vocabulary/heard", method: "GET", params: { title: "title", text: "text", url: "url" } },
  } as MetadataRoute.Manifest;
}
