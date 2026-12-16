import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LexiLog — Physical English Diary & Daily Progress Tracker",
    short_name: "LexiLog",
    description:
      "An interactive spiral-bound English notebook with red-pen grammar feedback, sticky-note vocabulary upgrades, and daily progress tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#EAE6DF",
    theme_color: "#7C9082",
    orientation: "any",
    categories: ["education", "productivity", "lifestyle"],
  };
}
