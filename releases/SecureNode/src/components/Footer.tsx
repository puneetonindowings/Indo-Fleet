"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Globe, Mail, MapPin, ShieldCheck, Terminal } from "lucide-react";
import { MaterButton } from "./MaterButton";
import { SITE_META } from "@/data/securenode";
import { usePageTransition } from "./PageTransitionProvider";

export function Footer() {
  const { navigateWithTransition } = usePageTransition();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigateWithTransition(href);
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard?.writeText(SITE_META.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <footer
      className="overflow-hidden pt-24 pb-0 text-[#06171d] transition-colors duration-350"
      data-background="light"
    >
      <div className="container-mater">
        {/* Top Callout Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#06171d]/15 pb-14 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h2
              data-anim="title"
              className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-[-0.03em] text-black sm:text-5xl lg:text-[56px]"
            >
              A Cybersecurity &amp; Digital Studio{" "}
              <span className="text-[#00364b]">Built on Trust.</span>
            </h2>
          </div>

          <div data-anim="up" className="shrink-0">
            <div className="anim-up-item">
              <MaterButton
                href="/contact"
                label="Start a Project"
                variant="yellow"
                cursorType="cursor-arrow"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Structured Directory with staggered entrance */}
        <div
          data-anim="up"
          className="grid grid-cols-1 gap-12 border-b border-[#06171d]/15 py-14 md:grid-cols-2 lg:grid-cols-12"
        >
          {/* Col 1: Direct Contact + Socials + Clean Entity Typography */}
          <div className="anim-up-item flex flex-col justify-between gap-8 lg:col-span-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#48798c]">
                Direct Contact
              </p>
              <p className="mt-3">
                <a
                  href={SITE_META.phoneHref}
                  className="cursor-area cursor-link font-display text-2xl font-extrabold tracking-tight text-black transition-colors hover:text-[#00364b]"
                >
                  {SITE_META.phoneDisplay}
                </a>
              </p>

              {/* Click-to-copy email UI touch */}
              <div className="mt-2 flex items-center gap-2.5">
                <a
                  href={`mailto:${SITE_META.email}`}
                  className="cursor-area cursor-link text-sm font-medium text-[#06171d] transition-colors hover:text-[#00364b] hover:underline"
                >
                  {SITE_META.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="cursor-area cursor-link inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-[#48798c] transition-colors hover:bg-[#00364b]/10 hover:text-[#00364b]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3 w-3 text-[#1ab6a4]" />
                      <span className="text-[#00364b]">Copied</span>
                    </>
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>

              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#48798c]">
                {SITE_META.registeredOffice}
              </p>

              {/* Circular Icon Links */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                {[
                  { label: "Services", href: "/services", Icon: ShieldCheck },
                  { label: "Solutions", href: "/solutions", Icon: Terminal },
                  { label: "Industries", href: "/industries", Icon: Globe },
                  { label: "Contact", href: "/contact", Icon: Mail },
                ].map(({ label, href, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={(e) => handleLink(e, href)}
                    aria-label={label}
                    title={label}
                    className="cursor-area cursor-link flex h-10 w-10 items-center justify-center rounded-full border border-[#06171d]/15 text-[#06171d] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00364b] hover:bg-[#00364b] hover:text-[#9efcf1]"
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                ))}
                <a
                  href={SITE_META.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open SecureNode location on map"
                  title="Location"
                  className="cursor-area cursor-external flex h-10 w-10 items-center justify-center rounded-full border border-[#06171d]/15 text-[#06171d] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00364b] hover:bg-[#00364b] hover:text-[#9efcf1]"
                >
                  <MapPin className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Clean Typographic MCA / CIN Info (No Card Box) */}
            <div className="text-xs leading-relaxed text-[#48798c]">
              <p className="font-semibold text-[#06171d]">{SITE_META.legalName}</p>
              <p className="mt-0.5">CIN: {SITE_META.cin}</p>
            </div>
          </div>

          {/* Col 2: Services */}
          <div className="anim-up-item lg:col-span-3">
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#48798c]">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-[#06171d]">
              {[
                { label: "Penetration Testing", href: "/services/penetration-testing" },
                { label: "Vulnerability Assessment", href: "/services/vulnerability-assessment" },
                { label: "Cloud Security", href: "/services/cloud-security" },
                { label: "Incident Response", href: "/services/incident-response" },
                { label: "Compliance Consulting", href: "/services/compliance-consulting" },
                { label: "Threat Monitoring", href: "/services/threat-monitoring" },
                { label: "Cybersecurity Training", href: "/services/cybersecurity-training" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleLink(e, link.href)}
                    className="cursor-area cursor-link group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1.5 hover:text-[#00364b]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#1ab6a4] opacity-0 transition-opacity group-hover:opacity-100" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Studio & Solutions */}
          <div className="anim-up-item lg:col-span-2">
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#48798c]">
              Studio
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-[#06171d]">
              {[
                { label: "About Us", href: "/about" },
                { label: "All Solutions", href: "/solutions" },
                { label: "Managed SOC", href: "/solutions/managed-security-services" },
                { label: "Zero-Trust Network", href: "/solutions/network-security-solutions" },
                { label: "Blog & Insights", href: "/blog" },
                { label: "Careers", href: "/careers" },
                { label: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleLink(e, link.href)}
                    className="cursor-area cursor-link group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1.5 hover:text-[#00364b]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#1ab6a4] opacity-0 transition-opacity group-hover:opacity-100" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Industries & Compliance */}
          <div className="anim-up-item lg:col-span-3">
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#48798c]">
              Industries &amp; Trust
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-[#06171d]">
              {[
                { label: "Finance & Banking", href: "/industries/finance" },
                { label: "Healthcare & HIPAA", href: "/industries/healthcare" },
                { label: "Education Networks", href: "/industries/education" },
                { label: "Government & CIP", href: "/industries/government" },
                { label: "E-commerce Defense", href: "/industries/ecommerce" },
                { label: "IT & SaaS Platforms", href: "/industries/it" },
                { label: "Pricing & Policies", href: "/pricing" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleLink(e, link.href)}
                    className="cursor-area cursor-link group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1.5 hover:text-[#00364b]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#1ab6a4] opacity-0 transition-opacity group-hover:opacity-100" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-4 py-8 text-xs text-[#48798c] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/privacy"
              onClick={(e) => handleLink(e, "/privacy")}
              className="cursor-area cursor-link transition-colors hover:text-[#00364b]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              onClick={(e) => handleLink(e, "/terms")}
              className="cursor-area cursor-link transition-colors hover:text-[#00364b]"
            >
              Terms of Service
            </Link>
            <Link
              href="/pricing"
              onClick={(e) => handleLink(e, "/pricing")}
              className="cursor-area cursor-link transition-colors hover:text-[#00364b]"
            >
              Refund Policy
            </Link>
            <span>Ghaziabad · India</span>
          </div>

          <p>© {new Date().getFullYear()} SecureNode. All rights reserved.</p>
        </div>
      </div>

      {/* Massive Edge-to-Edge Watermark with Verve Nova Soft Gradient Blur Fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative select-none overflow-hidden pt-2"
      >
        <p className="font-display bg-gradient-to-b from-[#06171d] via-[#06171d]/55 to-transparent bg-clip-text text-center text-[14.5vw] font-extrabold uppercase leading-[0.78] tracking-[-0.045em] text-transparent blur-[0.6px]">
          SECURENODE
        </p>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#ebece7] via-[#ebece7]/60 to-transparent backdrop-blur-[1.5px]" />
      </div>
    </footer>
  );
}
