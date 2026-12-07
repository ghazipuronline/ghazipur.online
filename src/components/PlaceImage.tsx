"use client";

import { useEffect, useRef, useState } from "react";

/** Photo with an illustrated fallback so a missing/blocked image never looks broken. */
export default function PlaceImage({ src, hue, alt, className = "", zoom = false }: { src: string | null; hue: number; alt: string; className?: string; zoom?: boolean }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // image may have failed before hydration, so onError never fired
  useEffect(() => { const el = ref.current; if (el && el.complete && el.naturalWidth === 0) setFailed(true); }, [src]);
  const bg = `linear-gradient(135deg, hsl(${hue} 70% 32%), hsl(${(hue + 40) % 360} 75% 52%))`;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: bg }}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} referrerPolicy="no-referrer" className={`h-full w-full object-cover ${zoom ? "kenburns" : ""}`} />
      ) : (
        <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
          <circle cx="310" cy="80" r="40" fill="rgba(255,255,255,.3)" />
          <path d="M0 205 Q100 185 200 200 T400 195 V260 H0Z" fill="rgba(0,0,0,.2)" />
          <g fill="rgba(255,255,255,.92)">
            <path d="M120 120a80 62 0 0 1 160 0Z" /><rect x="196" y="40" width="8" height="22" /><circle cx="200" cy="38" r="6" />
            <rect x="112" y="120" width="176" height="8" />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={124 + i * 29} y="128" width="9" height="54" />)}
            <rect x="100" y="182" width="200" height="12" /><rect x="88" y="194" width="224" height="12" />
          </g>
          <path d="M0 232 Q100 214 200 232 T400 226 V260 H0Z" fill="rgba(255,255,255,.2)" />
        </svg>
      )}
    </div>
  );
}
