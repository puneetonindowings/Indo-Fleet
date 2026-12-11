"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

const DAY_QUOTES: Record<number, string[]> = {
  0: [
    "Sunday. Zero-Trust standing watch.",
    "Calm before Monday’s threat scan...",
    "Enjoy Sunday. Our SOC never sleeps.",
  ],
  1: [
    "Monday. Let’s fortify the week.",
    "New week, zero compromises.",
    "Coffee first, then penetration testing...",
  ],
  2: [
    "Tuesday. All endpoints verified.",
    "Securing clouds while you build...",
    "Hackers don’t take Tuesdays off.",
  ],
  3: [
    "Wednesday. Halfway, zero breaches.",
    "Midweek check: firewalls still holding.",
    "Hump day? More like audit day...",
  ],
  4: [
    "Can you smell Friday already?",
    "Let the countdown to weekend begin...",
    "Thursday. Almost there, systems hardened.",
  ],
  5: [
    "Friday. Deploy safely, weekend’s near.",
    "Patch today, relax all weekend...",
    "Happy Friday. Perimeter locked tight.",
  ],
  6: [
    "Saturday. 24/7 watch stays on.",
    "Weekend mode: SOC still watching...",
    "Go offline. We’ve got the perimeter.",
  ],
};

export function Preloader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [filled, setFilled] = useState(false);
  const [line, setLine] = useState(() => DAY_QUOTES[new Date().getDay()][0]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (pathname !== "/" || hasPlayedRef.current) {
      setVisible(false);
      return;
    }
    hasPlayedRef.current = true;

    const day = new Date().getDay();
    const options = DAY_QUOTES[day] ?? DAY_QUOTES[1];
    const picked = options[Math.floor(Math.random() * options.length)];
    setLine(picked);

    const raf = requestAnimationFrame(() => {
      setFilled(true);
    });

    const fadeTimer = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("sn:preloader-done"));
      if (!wrapRef.current) {
        setVisible(false);
        return;
      }
      gsap.to(wrapRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
        onComplete: () => setVisible(false),
      });
    }, 1750);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fadeTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      ref={wrapRef}
      data-preloader
      className="pointer-events-none fixed inset-0 z-[9997] flex items-center justify-center overflow-hidden bg-[#ebece7] px-5"
    >
      <h2
        suppressHydrationWarning
        className={`mater-preloader-text font-display max-w-5xl text-center text-[36px] font-extrabold leading-[0.92] tracking-[-0.03em] sm:text-[58px] 2xl:text-[78px] ${
          filled ? "is-filled" : ""
        }`}
      >
        {line}
      </h2>
    </div>
  );
}
