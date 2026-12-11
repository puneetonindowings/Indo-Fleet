"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";
import { splitElementText } from "@/lib/splitText";

gsap.registerPlugin(ScrollTrigger, CustomEase);

if (typeof window !== "undefined") {
  CustomEase.create(
    "boxEase",
    "M0,0,C0.126,0.382,-0.014,0.674,0.144,0.822,0.336,1.002,0.818,1.001,1,1"
  );
}

interface TransitionContextValue {
  navigateWithTransition: (href: string) => void;
  scrollToElement: (selector: string) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  scrollToElement: () => {},
});

export const usePageTransition = () => useContext(TransitionContext);

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const isTransitioningRef = useRef(false);

  // Smooth Scroll (Lenis) synced with GSAP ScrollTrigger on desktop (>= 1200px),
  // matching Mater's responsive ScrollSmoother media rule.
  useEffect(() => {
    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    const setupSmooth = () => {
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
        rafCallback = null;
      }

      if (window.matchMedia("(min-width: 1200px)").matches) {
        lenis = new Lenis({
          duration: 0.65,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);

        rafCallback = (time: number) => {
          lenis?.raf(time * 1000);
        };
        gsap.ticker.add(rafCallback);
        gsap.ticker.lagSmoothing(0);
      } else {
        lenisRef.current = null;
      }
    };

    setupSmooth();
    const mm = window.matchMedia("(min-width: 1200px)");
    mm.addEventListener("change", setupSmooth);

    return () => {
      mm.removeEventListener("change", setupSmooth);
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Re-initialize Mater-style scroll animations & background transitions on every route change
  useEffect(() => {
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });

    const reverts: Array<() => void> = [];
    const ctx = gsap.context(() => {
      // 1. Dynamic pageBackground switcher ([data-background="light" | "dark"])
      const bgSections = document.querySelectorAll<HTMLElement>("[data-background]");
      const setBodyTheme = (theme: string | undefined) => {
        if (!theme) return;
        document.body.classList.remove("light", "dark");
        document.body.classList.add(theme);
      };
      setBodyTheme("light");

      bgSections.forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => setBodyTheme(section.dataset.background),
          onEnterBack: () => setBodyTheme(section.dataset.background),
        });
      });

      // 2. animTitle: clean character reveal that always settles at opacity: 1
      document.querySelectorAll<HTMLElement>("[data-anim='title']").forEach((el) => {
        if (el.dataset.animDone === "true") return;
        el.dataset.animDone = "true";
        const { chars, revert } = splitElementText(el);
        reverts.push(() => {
          revert();
          delete el.dataset.animDone;
        });

        const playReveal = () => {
          chars.forEach((ch) => {
            gsap.to(ch, {
              keyframes: [
                { opacity: 0.15, duration: 0.08 },
                { opacity: 0.9, duration: 0.1 },
                { opacity: 0.3, duration: 0.08 },
                { opacity: 1, duration: 0.18 },
              ],
              delay: Math.random() * 0.28,
              ease: "none",
              overwrite: "auto",
              onComplete: () => {
                ch.style.opacity = "1";
              },
            });
          });
        };

        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) {
          gsap.set(chars, { opacity: 0.15 });
          playReveal();
        } else {
          gsap.set(chars, { opacity: 0.08 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 94%",
            once: true,
            onEnter: playReveal,
          });
        }
      });

      // 3. animText: scrub word-by-word opacity + subtle tilt rotation
      document.querySelectorAll<HTMLElement>("[data-anim='text']").forEach((el) => {
        if (el.dataset.animDone === "true") return;
        el.dataset.animDone = "true";
        const { words, revert } = splitElementText(el);
        reverts.push(() => {
          revert();
          delete el.dataset.animDone;
        });

        gsap.set(words, { opacity: 0.16 });
        gsap.fromTo(
          el,
          { transformOrigin: "0% 50%", rotate: 1.4 },
          {
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "bottom 55%",
              scrub: true,
            },
          }
        );

        gsap.to(words, {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            end: "bottom 55%",
            scrub: true,
          },
        });
      });

      // 4. animUp: staggered upward entrance
      document.querySelectorAll<HTMLElement>("[data-anim='up']").forEach((group) => {
        const targets = group.querySelectorAll<HTMLElement>(".anim-up-item");
        const list = targets.length > 0 ? targets : [group];
        gsap.fromTo(
          list,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: "boxEase",
            clearProps: "transform",
            scrollTrigger: {
              trigger: group,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      // 5. animCards: bento column scroll parallax (desktop >= 800px)
      if (window.matchMedia("(min-width: 800px)").matches) {
        const container = document.querySelector<HTMLElement>("[data-bento-grid]");
        if (container) {
          container
            .querySelectorAll<HTMLElement>("[data-parallax]")
            .forEach((col) => {
              const yVal = Number(col.dataset.parallax || "0");
              gsap.to(col, {
                yPercent: -yVal * 0.25,
                ease: "none",
                scrollTrigger: {
                  trigger: container,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.1,
                },
              });
            });
        }
      }
    });

    // Keep ScrollTrigger synced if page height changes (e.g. filters, images)
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 100);
    });
    ro.observe(document.body);

    // Reveal Mater-style white diagonal brush strips when route finishes mounting
    if (curtainRef.current && isTransitioningRef.current) {
      const strips = curtainRef.current.querySelectorAll<HTMLElement>(".brush-strip");
      gsap.to(strips, {
        xPercent: 120,
        duration: 0.36,
        stagger: 0.03,
        ease: "power3.inOut",
        onComplete: () => {
          isTransitioningRef.current = false;
          if (curtainRef.current) {
            gsap.set(curtainRef.current, { display: "none" });
          }
          ScrollTrigger.refresh();
        },
      });
    } else {
      const id = setTimeout(() => ScrollTrigger.refresh(), 120);
      return () => {
        clearTimeout(id);
        if (resizeTimer) clearTimeout(resizeTimer);
        ro.disconnect();
        reverts.forEach((fn) => fn());
        ctx.revert();
      };
    }

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      ro.disconnect();
      reverts.forEach((fn) => fn());
      ctx.revert();
    };
  }, [pathname]);

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (href === pathname) {
        lenisRef.current?.scrollTo(0);
        if (!lenisRef.current) window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (!curtainRef.current || isTransitioningRef.current) {
        router.push(href);
        return;
      }

      isTransitioningRef.current = true;
      const strips = curtainRef.current.querySelectorAll<HTMLElement>(".brush-strip");
      gsap.set(curtainRef.current, { display: "block" });
      gsap.set(strips, { xPercent: -120 });
      gsap.to(strips, {
        xPercent: 0,
        duration: 0.32,
        stagger: 0.03,
        ease: "power3.inOut",
        onComplete: () => {
          router.push(href);
        },
      });
    },
    [pathname, router]
  );

  const scrollToElement = useCallback((selector: string) => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <TransitionContext.Provider
      value={{ navigateWithTransition, scrollToElement }}
    >
      {children}

      {/* Page Transition Curtain (Mater-style white diagonal brush wipe) */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        style={{ display: "none" }}
        className="pointer-events-none fixed inset-0 z-[9995] overflow-hidden"
      >
        <div className="absolute -inset-[30%] flex -rotate-[18deg] flex-col">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="brush-strip -my-[2px] flex-1 bg-white will-change-transform"
            />
          ))}
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
