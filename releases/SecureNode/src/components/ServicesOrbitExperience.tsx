"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES } from "@/data/securenode";
import { usePageTransition } from "./PageTransitionProvider";

gsap.registerPlugin(ScrollTrigger);

export function ServicesOrbitExperience() {
  const { navigateWithTransition } = usePageTransition();
  const trackRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const orbitWrapRef = useRef<HTMLDivElement>(null);
  const orbitCardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const pausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  // 14 pure-image cards (7 services x 2) for a full, balanced circular orbit
  const ringServices = useMemo(() => [...SERVICES, ...SERVICES], []);

  useEffect(() => {
    const track = trackRef.current;
    const orbitWrap = orbitWrapRef.current;
    const spotlight = spotlightRef.current;
    if (!track || !orbitWrap || !spotlight) return;

    let orbitAngle = 0;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          // Fade out intro headline smoothly in the first 14% of scroll
          if (titleRef.current) {
            const titleFade = Math.max(0, 1 - p * 7.5);
            titleRef.current.style.opacity = String(titleFade);
            titleRef.current.style.transform = `translateY(${-p * 60}px) scale(${1 - p * 0.08})`;
          }

          // Smoothly shrink & tuck the background orbit slightly as cards spotlight one-by-one
          if (p < 0.12) {
            setActiveIndex(-1);
            orbitWrap.style.opacity = "1";
            orbitWrap.style.transform = "translate3d(0, 0, 0) scale(1)";
            spotlight.style.opacity = "0";
            spotlight.style.pointerEvents = "none";
          } else {
            const detailProgress = (p - 0.12) / 0.88;
            const idx = Math.min(
              SERVICES.length - 1,
              Math.floor(detailProgress * SERVICES.length)
            );
            setActiveIndex(idx);

            const introBlend = Math.min(1, (p - 0.12) / 0.1);
            orbitWrap.style.opacity = String(1 - introBlend * 0.82);
            orbitWrap.style.transform = `translate3d(${-introBlend * 14}%, 0, 0) scale(${1 - introBlend * 0.18})`;
            spotlight.style.opacity = String(introBlend);
            spotlight.style.pointerEvents = introBlend > 0.35 ? "auto" : "none";
          }
        },
      });
    }, track);

    const tickerFn = () => {
      const dt = gsap.ticker.deltaRatio();
      if (!pausedRef.current) {
        orbitAngle += 0.0024 * dt;
      }

      const vw = window.innerWidth;
      const isMobile = vw < 768;
      const rx = isMobile ? Math.min(vw * 0.35, 145) : Math.min(vw * 0.22, 310);
      const ry = isMobile ? Math.min(vw * 0.36, 155) : Math.min(vw * 0.22, 275);
      const total = ringServices.length;

      for (let i = 0; i < total; i++) {
        const el = orbitCardRefs.current[i];
        if (!el) continue;
        const theta = (i / total) * Math.PI * 2 + orbitAngle;
        const x = Math.cos(theta) * rx;
        const y = Math.sin(theta) * ry;
        const depthScale = 0.88 + 0.12 * ((Math.sin(theta) + 1) / 2);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${depthScale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(50 + Math.sin(theta) * 20));
      }
    };

    gsap.ticker.add(tickerFn);

    return () => {
      gsap.ticker.remove(tickerFn);
      ctx.revert();
    };
  }, [ringServices.length]);

  // Animate spotlight card + details smoothly whenever activeIndex changes
  useEffect(() => {
    if (activeIndex < 0 || !spotlightRef.current) return;
    const card = spotlightRef.current.querySelector("[data-spotlight-card]");
    const copy = spotlightRef.current.querySelector("[data-spotlight-copy]");
    if (card) {
      gsap.fromTo(
        card,
        { scale: 0.9, y: 28, opacity: 0.4 },
        { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }
      );
    }
    if (copy) {
      gsap.fromTo(
        copy,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", delay: 0.06 }
      );
    }
  }, [activeIndex]);

  const currentService =
    activeIndex >= 0 ? SERVICES[activeIndex] : SERVICES[0];

  return (
    <div ref={trackRef} data-background="light" className="relative h-[420vh] bg-[#ebece7]">
      <section
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#ebece7] text-[#06171d]"
      >
      {/* Center Intro Headline (Stage 1 — fades out on scroll) */}
      <div
        ref={titleRef}
        className="pointer-events-none relative z-[140] flex max-w-2xl flex-col items-center px-6 text-center"
      >
        <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-black sm:text-6xl lg:text-[72px]">
          Defense That
          <br />
          Holds Up.
        </h1>
        <p className="mt-4 text-xs font-medium tracking-wide text-[#405c66] sm:text-sm">
          Scroll to explore each service · Click any card to open
        </p>
      </div>

      {/* Stage 1: Pure-Image Auto-Rotating Circular Orbit (Zero text on cards) */}
      <div
        ref={orbitWrapRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 will-change-transform"
      >
        {ringServices.map((svc, idx) => (
          <Link
            key={`${svc.id}-${idx}`}
            ref={(el) => {
              orbitCardRefs.current[idx] = el;
            }}
            href={`/services/${svc.id}`}
            aria-label={svc.title}
            title={svc.title}
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition(`/services/${svc.id}`);
            }}
            onMouseEnter={() => {
              pausedRef.current = true;
            }}
            onMouseLeave={() => {
              pausedRef.current = false;
            }}
            className="cursor-area cursor-arrow group pointer-events-auto absolute h-[155px] w-[120px] overflow-hidden rounded-[18px] bg-[#06171d] shadow-xl transition-transform duration-300 hover:shadow-2xl sm:h-[205px] sm:w-[158px] lg:h-[235px] lg:w-[180px]"
          >
            <Image
              src={svc.image}
              alt={svc.title}
              fill
              sizes="(max-width: 768px) 130px, 200px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        ))}
      </div>

      {/* Stage 2: One-by-One Expanded Pure Image Card + Details OUTSIDE the card */}
      <div
        ref={spotlightRef}
        style={{ opacity: 0, pointerEvents: "none" }}
        className="container-mater relative z-[160] pt-16 transition-opacity duration-300"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: Large Pure Image Card (Zero text inside card) */}
          <div className="lg:col-span-5">
            <Link
              data-spotlight-card
              href={`/services/${currentService.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition(`/services/${currentService.id}`);
              }}
              className="cursor-area cursor-arrow group relative block aspect-[4/4.6] w-full overflow-hidden rounded-[24px] bg-[#06171d] shadow-2xl will-change-transform"
            >
              <Image
                src={currentService.image}
                alt={currentService.title}
                fill
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Right: Clean Service Details Outside the Card */}
          <div data-spotlight-copy className="lg:col-span-7">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
              <span>
                0{Math.max(1, activeIndex + 1)} / 0{SERVICES.length}
              </span>
              <span>—</span>
              <span className="text-[#00364b]">{currentService.tag}</span>
            </div>

            <h2 className="font-display mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-black sm:text-5xl lg:text-[54px]">
              {currentService.title}
            </h2>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#405c66] sm:text-lg">
              {currentService.description}
            </p>

            {/* Key Capabilities */}
            <ul className="mt-6 space-y-2.5">
              {currentService.features.slice(0, 3).map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#06171d]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00364b]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href={`/services/${currentService.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition(`/services/${currentService.id}`);
                }}
                className="cursor-area cursor-arrow inline-flex items-center gap-2.5 rounded-full bg-[#00364b] px-7 py-3.5 text-sm font-semibold text-[#9efcf1] transition-all duration-300 hover:bg-[#06171d] hover:text-[#fffa78]"
              >
                <span>Explore {currentService.title}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <span className="text-xs font-semibold text-[#48798c]">
                {currentService.industries.slice(0, 3).join(" · ")}
              </span>
            </div>

            {/* Subtle Scroll Step Dots */}
            <div className="mt-8 flex items-center gap-2">
              {SERVICES.map((svc, idx) => (
                <span
                  key={svc.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-8 bg-[#00364b]"
                      : "w-2 bg-[#06171d]/20"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
