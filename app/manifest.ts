import type { MetadataRoute } from "next";

/** Lets the admin chat be installed to a phone home screen. Opens straight to the chat. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "3MIN SCALP Chat",
    short_name: "3MIN Chat",
    description: "Read and reply to customer messages.",
    start_url: "/admin/chat",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#050B12",
    theme_color: "#050B12",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
