"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export function CookiePill() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("sn_cookie_consent");
    if (!saved) {
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  const dismiss = (choice: "accepted" | "declined") => {
    localStorage.setItem("sn_cookie_consent", choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[9980] max-w-[340px] rounded-2xl bg-[#06171d] px-5 py-4 text-xs text-[#ebece7] shadow-2xl border border-[#214756]">
      <p className="leading-relaxed text-[#c6d6dc]">
        We use essential cookies to keep your session secure and fast.{" "}
        <Link
          href="/privacy"
          className="cursor-area cursor-link underline text-[#9efcf1]"
        >
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => dismiss("accepted")}
          className="cursor-area cursor-link rounded-full bg-[#9efcf1] px-4 py-1.5 font-semibold text-[#00364b] transition hover:bg-[#fffa78]"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => dismiss("declined")}
          className="cursor-area cursor-link rounded-full border border-[#214756] px-4 py-1.5 text-[#94aeb8] transition hover:text-white"
        >
          Essential only
        </button>
      </div>
    </div>
  );
}
