"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import lottie, { AnimationItem } from "lottie-web";
import { CURSOR_LOTTIE_DATA } from "@/lib/cursorLottie";

type CursorMode = "default" | "link" | "arrow" | "play" | "external";

export function CustomCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const lottieContainerRef = useRef<HTMLDivElement>(null);
  const lottieAnimRef = useRef<AnimationItem | null>(null);
  const [mode, setMode] = useState<CursorMode>("default");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const finePointer =
      window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
      window.innerWidth >= 1024;
    if (!finePointer) return;

    const outer = outerRef.current;
    if (!outer) return;

    const setX = gsap.quickSetter(outer, "x", "px");
    const setY = gsap.quickSetter(outer, "y", "px");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { x: pos.x, y: pos.y };
    setX(pos.x);
    setY(pos.y);

    if (lottieContainerRef.current) {
      lottieAnimRef.current = lottie.loadAnimation({
        container: lottieContainerRef.current,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: CURSOR_LOTTIE_DATA,
      });
    }

    const playSegment = (seg: [number, number]) => {
      lottieAnimRef.current?.playSegments([seg], true);
    };

    let hasMoved = false;

    const onMouseMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        pos.x = e.clientX;
        pos.y = e.clientY;
        setX(pos.x);
        setY(pos.y);
        setIsVisible(true);
        document.documentElement.classList.add("custom-cursor-active");
      }
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    const onMouseEnter = () => {
      if (hasMoved) setIsVisible(true);
    };

    const onMouseOver = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (!targetEl) return;

      // Restore native cursor on text inputs/selects/textareas
      if (targetEl.closest("input, textarea, select")) {
        setIsVisible(false);
        document.documentElement.classList.remove("custom-cursor-active");
        return;
      }

      if (hasMoved) {
        setIsVisible(true);
        document.documentElement.classList.add("custom-cursor-active");
      }

      const el = targetEl.closest<HTMLElement>(".cursor-area");
      if (!el) {
        setMode("default");
        playSegment([0, 20]);
        return;
      }
      if (el.classList.contains("cursor-play")) {
        setMode("play");
        playSegment([190, 250]);
      } else if (el.classList.contains("cursor-arrow")) {
        setMode("arrow");
        playSegment([110, 160]);
      } else if (el.classList.contains("cursor-external")) {
        setMode("external");
        playSegment([340, 410]);
      } else {
        setMode("link");
        playSegment([30, 50]);
      }
    };

    const tickerFn = () => {
      const dt = 1 - Math.pow(1 - 0.45, gsap.ticker.deltaRatio());
      pos.x += (target.x - pos.x) * dt;
      pos.y += (target.y - pos.y) * dt;
      setX(pos.x);
      setY(pos.y);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    gsap.ticker.add(tickerFn);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("mouseover", onMouseOver);
      gsap.ticker.remove(tickerFn);
      lottieAnimRef.current?.destroy();
    };
  }, []);

  const isExpanded = mode === "arrow" || mode === "external";
  const isPlay = mode === "play";

  return (
    <div
      className={`cursor-playground transition-opacity duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      <div
        ref={outerRef}
        className={`cursor-outer ${isExpanded ? "is-expanded" : ""} ${
          isPlay ? "is-play" : ""
        } ${mode === "link" ? "is-link" : ""}`}
      >
        <div
          ref={lottieContainerRef}
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-80"
        />
        {mode === "default" && (
          <span className="relative z-10 h-2 w-2 rounded-full bg-[#fffa78] shadow-[0_0_8px_rgba(255,250,120,0.9)]" />
        )}
        {mode === "link" && (
          <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-[#9efcf1]" />
        )}
        {mode === "arrow" && (
          <span className="relative z-10 text-xs font-bold tracking-tight">
            View →
          </span>
        )}
        {mode === "external" && (
          <span className="relative z-10 text-xs font-bold tracking-tight">
            Open ↗
          </span>
        )}
        {mode === "play" && (
          <span className="relative z-10 text-xs font-bold tracking-tight">
            SOC ▶
          </span>
        )}
      </div>
    </div>
  );
}
