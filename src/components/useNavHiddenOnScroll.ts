"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const scrollThreshold = 8;

export default function useNavHiddenOnScroll() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const scrollPosition = () => {
      const maxScroll = (document.scrollingElement?.scrollHeight ?? 0) - window.innerHeight;
      return Math.max(0, Math.min(window.scrollY, maxScroll));
    };

    let anchor = scrollPosition();
    let isHidden = false;
    setHidden(false);
    setAtTop(anchor < 1);

    const onScroll = () => {
      const current = scrollPosition();
      setAtTop(current < 1);
      if (current <= scrollThreshold) {
        anchor = current;
        isHidden = false;
        setHidden(false);
      } else if (isHidden) {
        anchor = Math.max(anchor, current);
        if (anchor - current >= scrollThreshold) {
          anchor = current;
          isHidden = false;
          setHidden(false);
        }
      } else {
        anchor = Math.min(anchor, current);
        if (current - anchor >= scrollThreshold) {
          anchor = current;
          isHidden = true;
          setHidden(true);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return { hidden, atTop };
}
