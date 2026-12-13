import type { ComponentPropsWithoutRef } from "react";
import { getImageProps } from "next/image";

type Props = ComponentPropsWithoutRef<"img"> & { src: string; alt: string; sizes: string };

/** Give GridFS photos responsive variants while retaining the original image URL. */
export default function StoredPhoto({ src, alt, sizes, ...attributes }: Props) {
  const uploaded = /^\/api\/media\/[a-f\d]{24}$/i.test(src);
  const responsive = uploaded ? getImageProps({ src, alt, fill: true, sizes }).props : undefined;

  // eslint-disable-next-line @next/next/no-img-element
  return <img {...attributes} src={responsive?.src ?? src} srcSet={responsive?.srcSet} sizes={responsive?.sizes} alt={alt} />;
}
