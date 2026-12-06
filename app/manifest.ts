import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Random Color Palette powered by CURBy-RNG",
    short_name: "Random Color",
    description:
      "Live 512-bit verifiable randomness converted into 21 RGB swatches and a grayscale backdrop every minute.",
    start_url: "/",
    display: "standalone",
    background_color: "#171717",
    theme_color: "#171717",
    icons: [],
  };
}
