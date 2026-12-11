"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { MaterButton } from "./MaterButton";
import { usePageTransition } from "./PageTransitionProvider";

const NAV_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Solutions", href: "/solutions" },
  { label: "Industries", href: "/industries" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/blog" },
];

export function Header() {
  const pathname = usePathname();
  const { navigateWithTransition } = usePageTransition();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Mater-style auto-hide header on downward scroll, reveal on upward scroll
  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);

      if (currentY > 60 && currentY > lastScrollY.current + 2 && !menuOpen) {
        setHiddenOnScroll(true);
      } else if (currentY < lastScrollY.current - 4 || currentY <= 40) {
        setHiddenOnScroll(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  useEffect(() => {
    const drawer = mobileDrawerRef.current;
    if (!drawer) return;

    if (menuOpen) {
      document.body.style.overflow = "hidden";
      gsap.set(drawer, { display: "flex", visibility: "visible" });
      gsap.fromTo(
        drawer,
        { xPercent: 100 },
        {
          xPercent: 0,
          duration: 0.45,
          ease: "power3.out",
        }
      );
      gsap.fromTo(
        drawer.querySelectorAll(".header-anim"),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, delay: 0.12 }
      );
    } else {
      document.body.style.overflow = "";
      gsap.to(drawer, {
        xPercent: 100,
        duration: 0.35,
        ease: "power3.inOut",
        onComplete: () => {
          if (mobileDrawerRef.current) {
            gsap.set(mobileDrawerRef.current, {
              display: "none",
              visibility: "hidden",
            });
          }
        },
      });
    }
  }, [menuOpen]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    navigateWithTransition(href);
  };

  return (
    <>
      <header
        className={`site-header fixed top-0 left-0 z-50 w-full ${
          scrolled ? "header-scrolled backdrop-blur-md" : "header-top"
        } ${hiddenOnScroll ? "header-hidden" : ""}`}
      >
        <div className="container-mater flex h-24 items-center justify-between">
          {/* Brand Wordmark */}
          <Link
            href="/"
            onClick={(e) => handleLink(e, "/")}
            className="cursor-area cursor-link font-display text-2xl font-extrabold tracking-[-0.03em] text-inherit transition-opacity hover:opacity-80"
            title="SecureNode Home"
          >
            SecureNode
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-9 lg:flex">
            <nav aria-label="Main navigation">
              <ul className="flex items-center gap-7">
                {NAV_LINKS.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={(e) => handleLink(e, item.href)}
                        className={`cursor-area cursor-link relative text-[16px] font-medium tracking-tight transition-opacity hover:opacity-70 ${
                          isActive ? "font-semibold" : "opacity-85"
                        }`}
                      >
                        {item.label}
                        {isActive && (
                          <span className="absolute -bottom-1.5 left-0 h-[2px] w-full rounded-full bg-[#1ab6a4]" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <MaterButton href="/contact" label="Let’s Talk" variant="teal" />
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="cursor-area cursor-link flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full bg-[#00364b] text-[#9efcf1] lg:hidden"
          >
            <span
              className={`h-0.5 w-5 rounded-full bg-current transition-transform ${
                menuOpen ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 rounded-full bg-current transition-opacity ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 rounded-full bg-current transition-transform ${
                menuOpen ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation (Mater headerControl pattern) */}
      <div
        ref={mobileDrawerRef}
        aria-hidden={!menuOpen}
        style={{ display: "none", visibility: "hidden" }}
        className={`fixed inset-0 z-[9990] flex-col justify-between bg-[#06171d] px-6 pb-10 pt-24 text-white lg:hidden ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="absolute right-6 top-6 rounded-full border border-[#214756] px-4 py-2 text-sm text-[#9efcf1]"
        >
          Close ✕
        </button>

        <nav>
          <ul className="flex flex-col gap-5">
            {[
              { label: "Home", href: "/" },
              ...NAV_LINKS,
              { label: "Careers", href: "/careers" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <li key={item.href} className="header-anim">
                <Link
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className="font-display text-3xl font-bold tracking-tight text-white hover:text-[#9efcf1]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-anim border-t border-[#214756] pt-6 text-sm text-[#48798c]">
          <p className="text-[#9efcf1]">audit@securenode.co.in</p>
          <p className="mt-1">Ghaziabad, Uttar Pradesh, India</p>
        </div>
      </div>
    </>
  );
}
