import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Random Colors powered by CURBy-RNG",
    short_name: "Random Color",
    description:
      "Live 512-bit verifiable randomness converted into 21 RGB swatches and a grayscale backdrop every minute.",
    start_url: "/",
    display: "standalone",
    background_color: "#1E1E24",
    theme_color: "#1E1E24",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "750x750",
        type: "image/png",
      },
    ],
  };
}
