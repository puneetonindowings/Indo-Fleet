"use client";

import React from "react";
import Link from "next/link";
import { usePageTransition } from "./PageTransitionProvider";

interface MaterButtonProps {
  href: string;
  label: string;
  variant?: "teal" | "yellow" | "outline";
  className?: string;
  cursorType?: "cursor-link" | "cursor-arrow";
}

export function MaterButton({
  href,
  label,
  variant = "teal",
  className = "",
  cursorType = "cursor-link",
}: MaterButtonProps) {
  const { navigateWithTransition } = usePageTransition();

  const variantClass =
    variant === "yellow"
      ? "btn-2-yellow"
      : variant === "outline"
        ? "btn-2-outline"
        : "btn-2-teal";

  const isExternal =
    href.startsWith("http") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:");

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isExternal) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(href);
  };

  const innerContent = (
    <>
      <div className="btn-2-display-text flex items-center justify-center">
        <span>{label}</span>
      </div>
      <div className="btn-2-hover-bcg" aria-hidden="true" />
      <div className="btn-2-hover-text-wrap" aria-hidden="true">
        <div className="btn-2-hover-text-row-main">
          <div className="btn-2-hover-text-row">
            <span className="btn-2-hover-text">{label}</span>
            <span className="btn-2-hover-text">{label}</span>
            <span className="btn-2-hover-text">{label}</span>
          </div>
          <div className="btn-2-hover-text-row">
            <span className="btn-2-hover-text">{label}</span>
            <span className="btn-2-hover-text">{label}</span>
            <span className="btn-2-hover-text">{label}</span>
          </div>
        </div>
      </div>
    </>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        onClick={handleClick}
        className={`btn-2 ${variantClass} cursor-area ${cursorType} ${className}`}
        title={label}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`btn-2 ${variantClass} cursor-area ${cursorType} ${className}`}
      title={label}
    >
      {innerContent}
    </Link>
  );
}
