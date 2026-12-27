import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { normalizeSocial, SOCIAL_KEYS, type SocialKey } from "@/lib/social";

const META: Record<SocialKey, { Icon: typeof Facebook; label: string; hover: string }> = {
  facebook: { Icon: Facebook, label: "Facebook", hover: "hover:bg-[#1877F2]" },
  instagram: { Icon: Instagram, label: "Instagram", hover: "hover:bg-gradient-to-tr hover:from-[#f9a825] hover:via-[#e1306c] hover:to-[#5851db]" },
  youtube: { Icon: Youtube, label: "YouTube", hover: "hover:bg-[#FF0000]" },
  x: { Icon: Twitter, label: "Twitter / X", hover: "hover:bg-black" },
  linkedin: { Icon: Linkedin, label: "LinkedIn", hover: "hover:bg-[#0A66C2]" },
};

/** Round icon buttons. `tone="onDark"` for the footer, `"light"` for cards. Brand colour fills on hover in both themes. */
export default function SocialLinks({ links, tone = "light", size = "md" }: { links: Partial<Record<SocialKey, string | undefined>>; tone?: "light" | "onDark"; size?: "sm" | "md" }) {
  const items = SOCIAL_KEYS.map((k) => ({ k, href: normalizeSocial(k, links[k]) })).filter((x) => x.href);
  if (!items.length) return null;
  const box = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const base = tone === "onDark" ? "border-white/20 bg-white/10 text-white" : "border-line bg-surface text-soft";
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ k, href }) => {
        const { Icon, label, hover } = META[k];
        return (
          <a key={k} href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={label} title={label}
            className={`grid ${box} place-items-center rounded-full border transition duration-300 hover:-translate-y-1 hover:border-transparent hover:text-white hover:shadow-lift ${base} ${hover}`}>
            <Icon className="h-[18px] w-[18px]" />
          </a>
        );
      })}
    </div>
  );
}
