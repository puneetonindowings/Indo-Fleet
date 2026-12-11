"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Lock,
  Shield,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  BENTO_STATS,
  BLOG_ARTICLES,
  FEATURED_PROJECTS,
  HERO_FLOATING_CARDS,
} from "@/data/securenode";
import { MaterButton } from "./MaterButton";
import { usePageTransition } from "./PageTransitionProvider";
import { splitElementText } from "@/lib/splitText";

gsap.registerPlugin(ScrollTrigger);

const TRUST_LOGOS_ROW_1 = [
  { name: "ISO 27001", sub: "CERTIFIED", Icon: Award, href: "/services/compliance-consulting" },
  { name: "SOC 2", sub: "TYPE II", Icon: CheckCircle2, href: "/services/compliance-consulting" },
  { name: "GDPR", sub: "PRIVACY", Icon: Lock, href: "/solutions/data-protection-privacy" },
  { name: "HIPAA", sub: "HEALTH", Icon: FileCheck2, href: "/industries/healthcare" },
  { name: "PCI DSS", sub: "FINTECH", Icon: CheckCircle2, href: "/industries/finance" },
  { name: "ZERO TRUST", sub: "ARCHITECTURE", Icon: Shield, href: "/solutions/network-security-solutions" },
];

const TRUST_LOGOS_ROW_2 = [
  { name: "FINANCE", sub: "BANKING", Icon: Landmark, href: "/industries/finance" },
  { name: "HEALTHCARE", sub: "CLINICAL", Icon: HeartPulse, href: "/industries/healthcare" },
  { name: "E-COMMERCE", sub: "RETAIL", Icon: ShoppingBag, href: "/industries/ecommerce" },
  { name: "EDUCATION", sub: "CAMPUS", Icon: GraduationCap, href: "/industries/education" },
  { name: "GOVERNMENT", sub: "PUBLIC", Icon: Building2, href: "/industries/government" },
  { name: "IT & SAAS", sub: "24/7 SOC", Icon: Cpu, href: "/industries/it" },
];

export function HomeExperience() {
  const { navigateWithTransition, scrollToElement } = usePageTransition();
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const introSceneRef = useRef<HTMLDivElement>(null);
  const showcaseCardRef = useRef<HTMLDivElement>(null);
  const newsSectionRef = useRef<HTMLElement>(null);
  const newsTrackRef = useRef<HTMLDivElement>(null);
  const [istTime, setIstTime] = useState("--:--:--");
  const [socModalOpen, setSocModalOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<
    "All" | "Offensive" | "Cloud & SOC" | "Compliance"
  >("All");

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [projectFilter]);

  // Live IST Clock (Mater MST / Standard Time bento card: "10:25 AM")
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now);
      setIstTime(formatted);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Close SOC Showcase modal on Escape
  useEffect(() => {
    if (!socModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSocModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [socModalOpen]);

  // Mater LoadAnim + Mouse Depth Parallax + Center Card Scroll Expand + Sticker Toggle
  useEffect(() => {
    const titleEl = heroTitleRef.current;
    let revertTitle: (() => void) | undefined;

    let onPreloaderDone: (() => void) | undefined;

    const ctx = gsap.context(() => {
      // 1. Hero SplitText-style LoadAnim + Directional Side Cards (synced with Preloader exit)
      const split = titleEl ? splitElementText(titleEl) : null;
      if (split) {
        revertTitle = split.revert;
        gsap.set(titleEl, { perspective: 500 });
        gsap.set(split.chars, { opacity: 0, y: 32, rotateX: -40 });
      }
      gsap.set(".hero-stagger", { y: 26, opacity: 0 });

      const floatCards = Array.from(
        document.querySelectorAll<HTMLElement>(".hero-float-item")
      );
      const offsets = [
        { x: 0, y: -90 },
        { x: -110, y: 0 },
        { x: 0, y: 90 },
        { x: 110, y: 0 },
      ];
      floatCards.forEach((card, i) => {
        const off = offsets[i] ?? { x: 0, y: 40 };
        gsap.set(card, { opacity: 0, scale: 0.86, x: off.x, y: off.y });
      });

      const playHeroEntrance = () => {
        if (split) {
          gsap.to(split.chars, {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.65,
            stagger: { each: 0.025, from: "random" },
            ease: "power3.out",
            delay: 0.18,
            onComplete: () => {
              revertTitle?.();
            },
          });
        }

        gsap.to(".hero-stagger", {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.28,
        });

        floatCards.forEach((card, i) => {
          gsap.to(card, {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            delay: 0.12 + i * 0.08,
          });
        });
      };

      const preloaderActive = Boolean(
        document.querySelector("[data-preloader]")
      );
      if (preloaderActive) {
        onPreloaderDone = () => playHeroEntrance();
        window.addEventListener("sn:preloader-done", onPreloaderDone, {
          once: true,
        });
      } else {
        playHeroEntrance();
      }

      // 2. Center Showcase Card Smooth Expand on Scroll (Compact -> Large as you scroll down)
      if (
        showcaseCardRef.current &&
        window.matchMedia("(min-width: 1024px)").matches
      ) {
        const innerImg = showcaseCardRef.current.querySelector("img");
        gsap.fromTo(
          showcaseCardRef.current,
          { scale: 0.88, y: 24, borderRadius: "26px" },
          {
            scale: 1.14,
            y: -16,
            borderRadius: "20px",
            ease: "none",
            scrollTrigger: {
              trigger: showcaseCardRef.current,
              start: "top 85%",
              end: "bottom 30%",
              scrub: 1.4,
            },
          }
        );
        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { scale: 1.14 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: showcaseCardRef.current,
                start: "top 85%",
                end: "bottom 30%",
                scrub: 1.4,
              },
            }
          );
        }
      }

      // 3.5 Mater-style scroll-velocity skew on project & news cards
      const projectSection = document.querySelector<HTMLElement>("[data-projects-section]");
      if (projectSection && window.matchMedia("(min-width: 1024px)").matches) {
        const cards = projectSection.querySelectorAll<HTMLElement>(".mater-project-media");
        const skewTo = gsap.quickTo(cards, "skewY", {
          duration: 0.45,
          ease: "power3.out",
        });
        ScrollTrigger.create({
          trigger: projectSection,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = Math.max(-3.5, Math.min(3.5, self.getVelocity() / -360));
            skewTo(v);
          },
        });
      }

      const newsSection = newsSectionRef.current;
      const newsTrack = newsTrackRef.current;
      if (newsSection && newsTrack) {
        const newsCards = newsSection.querySelectorAll<HTMLElement>(".news-slide-media");
        const skewNewsTo = gsap.quickTo(newsCards, "skewY", {
          duration: 0.45,
          ease: "power3.out",
        });

        const getScrollAmount = () =>
          Math.max(0, newsTrack.scrollWidth - window.innerWidth + 48);

        gsap.to(newsTrack, {
          x: () => -getScrollAmount(),
          ease: "none",
          scrollTrigger: {
            trigger: newsSection,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (window.innerWidth >= 1024) {
                const v = Math.max(-3, Math.min(3, self.getVelocity() / -400));
                skewNewsTo(v);
              }
            },
          },
        });
      }

    });

    // 4. Hero Mouse Parallax (Parallax.js depth behavior with gsap.quickTo)
    const scene = introSceneRef.current;
    const layers = scene?.querySelectorAll<HTMLElement>("[data-depth]") ?? [];
    const quickHandlers = Array.from(layers).map((layer) => ({
      depth: Number(layer.dataset.depth || "1"),
      xTo: gsap.quickTo(layer, "x", { duration: 0.65, ease: "power3.out" }),
      yTo: gsap.quickTo(layer, "y", { duration: 0.65, ease: "power3.out" }),
    }));

    const onPointerMove = (e: MouseEvent) => {
      if (!scene || window.innerWidth < 1024) return;
      const rect = scene.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      quickHandlers.forEach(({ depth, xTo, yTo }) => {
        xTo(-nx * 48 * depth);
        yTo(-ny * 36 * depth);
      });
    };

    scene?.addEventListener("mousemove", onPointerMove, { passive: true });

    return () => {
      if (onPreloaderDone) {
        window.removeEventListener("sn:preloader-done", onPreloaderDone);
      }
      scene?.removeEventListener("mousemove", onPointerMove);
      revertTitle?.();
      ctx.revert();
    };
  }, []);

  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    navigateWithTransition(href);
  };

  const filteredProjects =
    projectFilter === "All"
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.category === projectFilter);

  return (
    <div className="overflow-x-clip">
      {/* Interactive SOC Showcase Lightbox (triggered from Center Bento Card) */}
      {socModalOpen && (
        <div
          className="fixed inset-0 z-[9992] flex items-center justify-center bg-[#06171d]/90 p-6 backdrop-blur-md"
          onClick={() => setSocModalOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-[28px] border border-[#214756] bg-[#081c23] p-8 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSocModalOpen(false)}
              className="cursor-area cursor-link absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#214756] bg-[#06171d]/85 text-[#9efcf1] backdrop-blur-sm transition hover:bg-[#00364b]"
              aria-label="Close SOC Preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative mb-6 h-60 w-full overflow-hidden rounded-2xl border border-[#214756]">
              <Image
                src="/images/hero-soc.jpg"
                alt="SecureNode 24/7 SOC Architecture"
                fill
                className="object-cover"
              />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9efcf1]">
              SECURENODE 24/7 MANAGED SOC
            </p>
            <h3 className="font-display mt-2 text-3xl font-bold">
              Continuous Defense &amp; Rapid Containment
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#cfe9e6]">
              Real-time SIEM log correlation, automated EDR endpoint quarantine,
              cloud drift alerts, and sub-30-minute analyst incident escalation
              for enterprise teams.
            </p>
            <div className="mt-6">
              <MaterButton
                href="/solutions/managed-security-services"
                label="Explore Managed SOC"
                variant="yellow"
                cursorType="cursor-arrow"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SECTION 1: HERO (Exact Mater intro-home: Pure text center + 4 pure floating images)
         ======================================================== */}
      <section
        ref={introSceneRef}
        data-background="light"
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden pt-28 pb-20 lg:pt-32"
      >
        {/* 4 Floating Peripheral Visuals — Uniform 300x300 squares cropped at edges (Exact Mater position-1..4) */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {/* position-1: top-center-left */}
          <div
            data-depth="1"
            className="pointer-events-auto absolute left-[33%] -top-14 h-[310px] w-[310px] xl:-top-10 xl:h-[350px] xl:w-[350px]"
          >
            <Link
              href={HERO_FLOATING_CARDS[0].href}
              onClick={(e) => handleLink(e, HERO_FLOATING_CARDS[0].href)}
              title={HERO_FLOATING_CARDS[0].title}
              className="hero-float-item cursor-area cursor-arrow relative block h-full w-full overflow-hidden rounded-[22px] shadow-2xl"
            >
              <Image
                src={HERO_FLOATING_CARDS[0].image}
                alt={HERO_FLOATING_CARDS[0].title}
                fill
                priority
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          </div>

          {/* position-2: mid-left */}
          <div
            data-depth="1.2"
            className="pointer-events-auto absolute -left-14 top-[23%] h-[290px] w-[290px] xl:-left-10 xl:h-[330px] xl:w-[330px]"
          >
            <Link
              href={HERO_FLOATING_CARDS[1].href}
              onClick={(e) => handleLink(e, HERO_FLOATING_CARDS[1].href)}
              title={HERO_FLOATING_CARDS[1].title}
              className="hero-float-item cursor-area cursor-arrow relative block h-full w-full overflow-hidden rounded-[22px] shadow-2xl"
            >
              <Image
                src={HERO_FLOATING_CARDS[1].image}
                alt={HERO_FLOATING_CARDS[1].title}
                fill
                priority
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          </div>

          {/* position-3: bottom-left-center */}
          <div
            data-depth="0.6"
            className="pointer-events-auto absolute -bottom-24 left-[22%] h-[310px] w-[310px] xl:-bottom-24 xl:h-[350px] xl:w-[350px]"
          >
            <Link
              href={HERO_FLOATING_CARDS[2].href}
              onClick={(e) => handleLink(e, HERO_FLOATING_CARDS[2].href)}
              title={HERO_FLOATING_CARDS[2].title}
              className="hero-float-item cursor-area cursor-arrow relative block h-full w-full overflow-hidden rounded-[22px] shadow-2xl"
            >
              <Image
                src={HERO_FLOATING_CARDS[2].image}
                alt={HERO_FLOATING_CARDS[2].title}
                fill
                priority
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          </div>

          {/* position-4: right-center */}
          <div
            data-depth="1.2"
            className="pointer-events-auto absolute -right-14 top-[35%] h-[290px] w-[290px] xl:-right-10 xl:h-[330px] xl:w-[330px]"
          >
            <Link
              href={HERO_FLOATING_CARDS[3].href}
              onClick={(e) => handleLink(e, HERO_FLOATING_CARDS[3].href)}
              title={HERO_FLOATING_CARDS[3].title}
              className="hero-float-item cursor-area cursor-arrow relative block h-full w-full overflow-hidden rounded-[22px] shadow-2xl"
            >
              <Image
                src={HERO_FLOATING_CARDS[3].image}
                alt={HERO_FLOATING_CARDS[3].title}
                fill
                priority
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          </div>
        </div>

        {/* Center Hero Typography (Exact Mater text-intro) */}
        <div
          data-depth="0.8"
          className="container-mater relative z-10 flex flex-col items-center px-6 text-center"
        >
          <h1
            ref={heroTitleRef}
            className="font-display max-w-[700px] text-5xl font-extrabold leading-[0.92] tracking-[-0.04em] text-black sm:text-7xl lg:text-[84px] xl:text-[92px]"
          >
            Secure your digital future.
          </h1>

          <p className="hero-stagger mt-6 max-w-[560px] text-lg leading-relaxed text-[#405c66] sm:text-xl">
            At SecureNode, our mission is to build digital trust through
            innovation, expertise, and proactive defense strategies.
          </p>

          {/* Mobile Visual Showcase Card */}
          <div className="hero-stagger mt-10 w-full max-w-md lg:hidden">
            <div
              onClick={() => setSocModalOpen(true)}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#06171d] shadow-xl"
            >
              <Image
                src="/images/hero-soc.jpg"
                alt="SecureNode Cybersecurity"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bottom-Center Scroll Down Arrow (Exact Mater circular scroll-down-btn) */}
        <button
          type="button"
          onClick={() => scrollToElement("#home-scroll-1")}
          aria-label="Scroll down"
          className="hero-stagger cursor-area cursor-link absolute bottom-8 left-1/2 z-20 hidden h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-[#00364b]/30 text-[#00364b] transition hover:translate-y-1 hover:border-[#00364b] lg:flex"
        >
          <ArrowDown className="h-5 w-5" />
        </button>
      </section>

      {/* ========================================================
          SECTION 2: HOME ABOUT (Exact Mater home-about: asymmetric 2-block editorial)
         ======================================================== */}
      <section
        id="home-scroll-1"
        data-background="light"
        className="py-28 lg:py-44"
      >
        <div className="container-mater">
          <div className="mb-16 lg:ml-[8%] lg:w-[64%] lg:max-w-[935px]">
            <h2
              data-anim="title"
              className="font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.035em] text-black sm:text-6xl lg:text-[78px]"
            >
              We build secure, scalable, and resilient digital solutions.
            </h2>
          </div>

          <div className="lg:ml-[42%] lg:max-w-[620px]">
            <div className="space-y-6 text-xl leading-[1.6] tracking-[-0.015em] text-[#06171d] sm:text-2xl">
              <p data-anim="text">
                SecureNode is a modern cybersecurity and IT solutions company
                focused on building scalable, secure, and future-ready digital
                systems across industries.
              </p>
              <p data-anim="text">
                Our team blends automation, threat intelligence, and secure
                engineering to protect businesses before attacks begin — from
                penetration testing and Zero-Trust architecture to 24/7 SOC
                monitoring.
              </p>
              <p data-anim="text">
                Built on Adaptive Intelligence, Deep Threat Monitoring, and
                Identity Protection, we empower finance, healthcare, education,
                government, and e-commerce teams to grow safely.
              </p>
            </div>

            <div data-anim="up" className="mt-10">
              <div className="anim-up-item">
                <MaterButton
                  href="/about"
                  label="Meet SecureNode"
                  variant="teal"
                  cursorType="cursor-link"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3: 5-COLUMN PARALLAX BENTO GRID (Exact Mater cards-section)
         ======================================================== */}
      <section data-background="light" className="pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="w-full px-4 sm:px-6 lg:px-[30px]">
          <div
            data-bento-grid
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:flex lg:items-start lg:justify-between lg:gap-4"
          >
            {/* Column 1 (Highest column, data-parallax="36") */}
            <div
              data-parallax="36"
              className="flex flex-col gap-8 lg:w-1/5"
            >
              <Link
                href="/services"
                onClick={(e) => handleLink(e, "/services")}
                className="bento-card cursor-area cursor-arrow min-h-[340px] bg-[#00364b] text-[#9efcf1]"
              >
                <p className="text-xs font-semibold tracking-wider text-[#9efcf1]">
                  01 / <span className="opacity-30">06</span>
                </p>
                <div className="mt-16">
                  <h3 className="font-display text-6xl font-extrabold leading-none tracking-[-0.04em] text-[#9efcf1] xl:text-[80px]">
                    {BENTO_STATS.ongoingProjects}
                  </h3>
                  <p className="mt-4 text-sm leading-snug text-[#9efcf1]">
                    security &amp; digital builds securing enterprise stacks.{" "}
                    <span className="font-semibold underline">
                      Explore services.
                    </span>
                  </p>
                </div>
              </Link>

              {/* Pure tall portrait image card (Mater size-1) */}
              <div className="bento-card group relative h-[420px] overflow-hidden !p-0">
                <Image
                  src="/images/bento-defense.jpg"
                  alt="SecureNode Zero-Trust Vault Architecture"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Column 2 (Staggered down, data-parallax="26") */}
            <div
              data-parallax="26"
              className="flex flex-col gap-8 lg:mt-28 lg:w-1/5"
            >
              <Link
                href="/services/penetration-testing"
                onClick={(e) => handleLink(e, "/services/penetration-testing")}
                className="bento-card cursor-area cursor-arrow min-h-[340px] bg-[#06171d] text-[#ebece7]"
              >
                <p className="text-xs font-semibold tracking-wider text-[#ebece7]">
                  02 / <span className="opacity-30">06</span>
                </p>
                <div className="mt-16">
                  <h3 className="font-display text-6xl font-extrabold leading-none tracking-[-0.04em] xl:text-[80px]">
                    85%
                  </h3>
                  <p className="mt-4 text-sm leading-snug text-[#ebece7]">
                    attack exposure reduction via simulated VAPT audits.{" "}
                    <span className="font-semibold underline">View VAPT</span>
                  </p>
                </div>
              </Link>

              <div className="bento-card min-h-[290px] bg-[#fffa78] text-[#06171d]">
                <p className="text-xs font-semibold tracking-wider">
                  SNT / <span className="text-[#06171d]/75">SECURENODE TIME</span>
                </p>
                <div className="mt-12">
                  <h3 className="font-display text-4xl font-extrabold leading-none tracking-[-0.03em] xl:text-[52px]">
                    {istTime.split(" ")[0]}{" "}
                    <span className="text-base font-bold uppercase tracking-wider">
                      {istTime.split(" ")[1] || ""}
                    </span>
                  </h3>
                  <p className="mt-3 text-sm font-medium leading-snug">
                    Proactive defense never clocks out.
                  </p>
                </div>
              </div>
            </div>

            {/* Column 3: Center Interactive Visual Showcase Card (Dropped low like Mater cardsVideo) */}
            <div className="relative z-20 flex flex-col lg:mt-44 lg:w-1/5">
              <div
                ref={showcaseCardRef}
                onClick={() => setSocModalOpen(true)}
                className="cursor-area cursor-play group relative h-[500px] overflow-hidden rounded-[20px] bg-[#06171d] shadow-2xl will-change-transform lg:h-[620px]"
              >
                <Image
                  src="/images/hero-soc.jpg"
                  alt="SecureNode 24/7 SOC Showcase"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Column 4 (data-parallax="22") */}
            <div
              data-parallax="22"
              className="flex flex-col gap-8 lg:mt-16 lg:w-1/5"
            >
              <Link
                href="/industries/finance"
                onClick={(e) => handleLink(e, "/industries/finance")}
                className="bento-card cursor-area cursor-arrow min-h-[340px] bg-[#06171d] text-[#ebece7]"
              >
                <p className="text-xs font-semibold tracking-wider">
                  04 / <span className="opacity-30">06</span>
                </p>
                <div className="mt-16">
                  <h3 className="font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.03em] xl:text-[40px]">
                    Fintech
                    <br />
                    Experts
                  </h3>
                  <p className="mt-4 text-sm leading-snug text-[#ebece7]">
                    PCI DSS &amp; RBI compliance with 82% fraud reduction.{" "}
                    <span className="font-semibold underline">
                      How do we do it?
                    </span>
                  </p>
                </div>
              </Link>

              <Link
                href="/services/incident-response"
                onClick={(e) => handleLink(e, "/services/incident-response")}
                className="bento-card cursor-area cursor-arrow min-h-[320px] bg-[#00364b] text-[#9efcf1]"
              >
                <p className="text-xs font-semibold tracking-wider">
                  RAPID IR / <span className="opacity-40">GHAZIABAD</span>
                </p>
                <div className="mt-16">
                  <h3 className="font-display text-5xl font-extrabold leading-none tracking-[-0.04em] xl:text-[54px] 2xl:text-[64px]">
                    &lt;30m
                  </h3>
                  <p className="mt-4 text-sm leading-snug">
                    Incident containment target across cloud &amp; endpoints.
                  </p>
                </div>
              </Link>
            </div>

            {/* Column 5 (data-parallax="18") */}
            <div
              data-parallax="18"
              className="flex flex-col gap-8 lg:mt-16 lg:w-1/5"
            >
              {/* Pure square/landscape image card (Mater size-2) */}
              <div className="bento-card group relative h-[270px] overflow-hidden !p-0">
                <Image
                  src="/images/service-cloud.jpg"
                  alt="Cloud Security & Zero-Trust"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <Link
                href="/services/cloud-security"
                onClick={(e) => handleLink(e, "/services/cloud-security")}
                className="bento-card cursor-area cursor-arrow min-h-[360px] bg-[#fffa78] text-[#06171d]"
              >
                <p className="text-xs font-semibold tracking-wider">
                  06 / <span className="opacity-40">06</span>
                </p>
                <div className="mt-16">
                  <h3 className="font-display text-3xl font-extrabold leading-[1.02] tracking-[-0.03em] xl:text-[40px]">
                    Masters of
                    <br />
                    Cloud
                  </h3>
                  <p className="mt-4 text-sm leading-snug">
                    AWS, Azure &amp; GCP hardening with 90% less drift.{" "}
                    <span className="font-semibold underline">
                      What’s our secret?
                    </span>
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3.5: FEATURED ENGAGEMENTS (Exact Mater 2-col asymmetric masonry)
         ======================================================== */}
      <section
        data-projects-section
        data-background="dark"
        className="relative py-28 lg:py-40"
      >
        <div className="container-mater">
          {/* Mater 2-Column Asymmetric Layout: Left column has heading at top + staggered cards; Right column starts with largest card */}
          <div className="grid grid-cols-1 gap-x-14 gap-y-20 md:grid-cols-2 lg:gap-x-20 lg:gap-y-28">
            {/* Left Column: Title at top + even-indexed cards (1, 3, 5...) */}
            <div className="flex flex-col gap-24 lg:gap-36">
              <div className="max-w-sm lg:pt-4">
                <h2
                  data-anim="title"
                  className="mater-mint-heading font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[60px]"
                >
                  Our latest
                  <br />
                  projects
                </h2>
                <div className="mt-8">
                  <MaterButton
                    href="/solutions"
                    label="All Solutions"
                    variant="yellow"
                    cursorType="cursor-arrow"
                  />
                </div>
              </div>

              {filteredProjects
                .filter((_, idx) => idx % 2 === 1)
                .map((project) => (
                  <article
                    key={project.id}
                    className={`group ${
                      project.size === "small"
                        ? "lg:w-[68%] lg:ml-[10%]"
                        : "lg:w-[86%] lg:ml-auto"
                    }`}
                  >
                    <Link
                      href={project.href}
                      onClick={(e) => handleLink(e, project.href)}
                      className="cursor-area cursor-arrow block"
                    >
                      <div className="mater-project-media relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#081c23] will-change-transform">
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#06171d]/0 transition-colors duration-300 group-hover:bg-[#06171d]/55" />
                      </div>
                      <h3 className="mater-adaptive-card-title font-display mt-6 text-2xl font-bold leading-snug tracking-tight group-hover:text-[#fffa78] sm:text-3xl">
                        {project.title}
                      </h3>
                    </Link>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-[#7fa0ad]">
                      {project.tags.map((tag, tagIdx) => (
                        <React.Fragment key={tag}>
                          <span>{tag}</span>
                          {tagIdx < project.tags.length - 1 && (
                            <span className="opacity-40">/</span>
                          )}
                        </React.Fragment>
                      ))}
                    </p>
                  </article>
                ))}
            </div>

            {/* Right Column: Starts immediately with largest card + odd-indexed cards (0, 2, 4...) */}
            <div className="flex flex-col gap-24 lg:gap-36">
              {filteredProjects
                .filter((_, idx) => idx % 2 === 0)
                .map((project, colIdx) => (
                  <article
                    key={project.id}
                    className={`group ${
                      colIdx === 0
                        ? "w-full"
                        : project.size === "medium"
                        ? "lg:w-[78%] lg:ml-auto"
                        : "lg:w-[90%]"
                    }`}
                  >
                    <Link
                      href={project.href}
                      onClick={(e) => handleLink(e, project.href)}
                      className="cursor-area cursor-arrow block"
                    >
                      <div className="mater-project-media relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#081c23] will-change-transform">
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#06171d]/0 transition-colors duration-300 group-hover:bg-[#06171d]/55" />
                      </div>
                      <h3 className="mater-adaptive-card-title font-display mt-6 text-2xl font-bold leading-snug tracking-tight group-hover:text-[#fffa78] sm:text-3xl">
                        {project.title}
                      </h3>
                    </Link>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-[#7fa0ad]">
                      {project.tags.map((tag, tagIdx) => (
                        <React.Fragment key={tag}>
                          <span>{tag}</span>
                          {tagIdx < project.tags.length - 1 && (
                            <span className="opacity-40">/</span>
                          )}
                        </React.Fragment>
                      ))}
                    </p>
                  </article>
                ))}
            </div>
          </div>

          {/* Floating Sticky Filter Pill Bar (Mater blog-list filter) */}
          <div className="sticky bottom-6 z-30 mt-20 flex justify-center px-2">
            <div className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[#214756] bg-[#081c23]/95 p-1.5 shadow-2xl backdrop-blur-md">
              {(["All", "Offensive", "Cloud & SOC", "Compliance"] as const).map(
                (cat) => {
                  const active = projectFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProjectFilter(cat)}
                      className={`cursor-area cursor-link whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold tracking-tight transition-colors sm:px-4 sm:py-2 sm:text-sm ${
                        active
                          ? "bg-[#fffa78] text-[#06171d]"
                          : "text-[#dfe2d2] hover:text-[#9efcf1]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 4: NEWS-SLIDER / INSIGHTS (Sticky horizontal glide without DOM pin mutation)
         ======================================================== */}
      <section
        ref={newsSectionRef}
        data-news-section
        data-background="light"
        className="relative h-[260vh] text-[#06171d]"
      >
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden py-12">
        <div className="container-mater text-center">
          <h2
            data-anim="title"
            className="mater-adaptive-heading font-display mx-auto max-w-3xl text-4xl font-extrabold leading-[1.03] tracking-[-0.035em] sm:text-5xl lg:text-[72px]"
          >
            Behind the Defense
          </h2>

          <div className="mt-8 flex justify-center">
            <MaterButton
              href="/blog"
              label="All Insights"
              variant="teal"
              cursorType="cursor-link"
            />
          </div>
        </div>

        <div className="mt-10 overflow-hidden px-4 sm:px-10 lg:pl-[12%]">
          <div
            ref={newsTrackRef}
            className="flex w-max gap-8 py-2 will-change-transform"
          >
            {BLOG_ARTICLES.map((post) => (
              <div
                key={post.id}
                className="group w-[290px] shrink-0 sm:w-[370px] xl:w-[400px]"
              >
                <Link
                  href={`/blog/${post.id}`}
                  onClick={(e) => handleLink(e, `/blog/${post.id}`)}
                  className="cursor-area cursor-arrow block"
                >
                  <div className="news-slide-media relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#06171d] will-change-transform">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[#06171d]/0 transition-colors duration-300 group-hover:bg-[#06171d]/55" />
                  </div>
                  <h3 className="mater-adaptive-card-title font-display mt-5 text-xl font-bold leading-snug tracking-tight group-hover:text-[#00364b]">
                    {post.title}
                  </h3>
                </Link>
                <p className="mt-2 text-sm text-[#747474]">
                  <Link
                    href="/blog"
                    onClick={(e) => handleLink(e, "/blog")}
                    className="cursor-area cursor-link hover:text-[#06171d]"
                  >
                    {post.category.charAt(0) +
                      post.category.slice(1).toLowerCase()}
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: LOGO-CAROUSEL INFINITE MARQUEE (Top Left, Bottom Right)
         ======================================================== */}
      <section data-background="light" className="overflow-x-clip pt-24 pb-36 lg:pt-36 lg:pb-48">
        <div className="container-mater">
          <div className="mx-auto mb-24 max-w-4xl text-center">
            <h2
              data-anim="title"
              className="mater-adaptive-heading font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[64px]"
            >
              Trust this solid is built, never assumed.
            </h2>
          </div>
        </div>

        <div className="space-y-12 lg:space-y-16">
          {/* Row 1: Moving Left */}
          <div className="overflow-hidden">
            <div className="marquee-track items-center gap-12 pr-12 lg:gap-20 lg:pr-20">
              {[...TRUST_LOGOS_ROW_1, ...TRUST_LOGOS_ROW_1].map(
                ({ name, sub, Icon, href }, idx) => (
                  <Link
                    key={`${name}-${idx}`}
                    href={href}
                    onClick={(e) => handleLink(e, href)}
                    className="mater-adaptive-card-title cursor-area cursor-link group flex min-h-[66px] shrink-0 items-center gap-3.5 opacity-85 transition-all duration-300 hover:-translate-y-0.5 hover:text-[#00364b] hover:opacity-100"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#06171d]/15 bg-[#dfe2d2]/55 text-[#00364b] transition-colors group-hover:border-[#00364b]/40 group-hover:bg-[#00364b] group-hover:text-[#9efcf1]">
                      <Icon className="h-5 w-5 stroke-[2]" />
                    </span>
                    <span className="flex flex-col leading-none">
                      <span className="mater-adaptive-card-title font-display text-base font-extrabold tracking-tight sm:text-lg">
                        {name}
                      </span>
                      <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#48798c]">
                        {sub}
                      </span>
                    </span>
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Row 2: Moving Right */}
          <div className="overflow-hidden">
            <div className="marquee-track-reverse items-center gap-12 pr-12 lg:gap-20 lg:pr-20">
              {[...TRUST_LOGOS_ROW_2, ...TRUST_LOGOS_ROW_2].map(
                ({ name, sub, Icon, href }, idx) => (
                  <Link
                    key={`${name}-${idx}`}
                    href={href}
                    onClick={(e) => handleLink(e, href)}
                    className="mater-adaptive-card-title cursor-area cursor-link group flex min-h-[66px] shrink-0 items-center gap-3.5 opacity-85 transition-all duration-300 hover:-translate-y-0.5 hover:text-[#00364b] hover:opacity-100"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#06171d]/15 bg-[#dfe2d2]/55 text-[#00364b] transition-colors group-hover:border-[#00364b]/40 group-hover:bg-[#00364b] group-hover:text-[#9efcf1]">
                      <Icon className="h-5 w-5 stroke-[2]" />
                    </span>
                    <span className="flex flex-col leading-none">
                      <span className="mater-adaptive-card-title font-display text-base font-extrabold tracking-tight sm:text-lg">
                        {name}
                      </span>
                      <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#48798c]">
                        {sub}
                      </span>
                    </span>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
