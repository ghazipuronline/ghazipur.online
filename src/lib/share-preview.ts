import type { Metadata } from "next";

export function sharePreview(title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const image = { url: "/brand/og.png", width: 1200, height: 630, alt: "Ghazipur Online logo" };
  return {
    openGraph: { title, description, images: [image], type: "website", siteName: "Ghazipur Online" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
