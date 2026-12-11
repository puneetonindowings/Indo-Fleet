"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_META } from "@/data/securenode";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Penetration Testing / VAPT",
    message: "",
  });
  const [status, setStatus] = useState<{
    type: "idle" | "submitting" | "success" | "error";
    text?: string;
    refId?: string;
  }>({ type: "idle" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          type: "contact",
          role: form.service,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Failed to send." });
        return;
      }
      setStatus({
        type: "success",
        text: data.message,
        refId: data.referenceId,
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        service: "Penetration Testing / VAPT",
        message: "",
      });
    } catch {
      setStatus({
        type: "error",
        text: "Network error. You can email us directly at audit@securenode.co.in.",
      });
    }
  };

  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            LET’S TALK SECURITY
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Start your security audit or digital build.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            Have questions, need a VAPT proposal, or dealing with an urgent
            incident? Our engineering team responds rapidly.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form Card */}
          <div className="rounded-[28px] border border-[#d9d3c6] bg-white p-8 sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#06171d]">
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#405c66]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-2xl border border-[#d9d3c6] bg-[#f8f9f5] px-4 py-3 text-sm text-[#06171d] focus:border-[#00364b] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#405c66]">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full rounded-2xl border border-[#d9d3c6] bg-[#f8f9f5] px-4 py-3 text-sm text-[#06171d] focus:border-[#00364b] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#405c66]">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 ..."
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full rounded-2xl border border-[#d9d3c6] bg-[#f8f9f5] px-4 py-3 text-sm text-[#06171d] focus:border-[#00364b] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#405c66]">
                    Area of Interest
                  </label>
                  <select
                    value={form.service}
                    onChange={(e) =>
                      setForm({ ...form, service: e.target.value })
                    }
                    className="w-full rounded-2xl border border-[#d9d3c6] bg-[#f8f9f5] px-4 py-3 text-sm text-[#06171d] focus:border-[#00364b] focus:bg-white focus:outline-none"
                  >
                    <option>Penetration Testing / VAPT</option>
                    <option>24/7 Managed SOC</option>
                    <option>Cloud Security Hardening</option>
                    <option>Compliance (ISO 27001 / GDPR / HIPAA)</option>
                    <option>Incident Response</option>
                    <option>Secure Web / App Engineering</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#405c66]">
                  Project Details *
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Tell us about your scope, timeline, or target applications..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[#d9d3c6] bg-[#f8f9f5] px-4 py-3 text-sm text-[#06171d] focus:border-[#00364b] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status.type === "submitting"}
                className="cursor-area cursor-link rounded-full bg-[#00364b] px-8 py-4 text-sm font-bold text-[#9efcf1] transition hover:bg-[#06171d] disabled:opacity-60"
              >
                {status.type === "submitting"
                  ? "Sending Inquiry..."
                  : "Send Inquiry →"}
              </button>

              {status.type === "success" && (
                <div className="rounded-2xl bg-[#9efcf1]/40 p-4 text-sm text-[#00364b]">
                  <p className="font-bold">
                    ✓ {status.text} (Ref: {status.refId})
                  </p>
                </div>
              )}

              {status.type === "error" && (
                <div className="rounded-2xl bg-[#ef4b4b]/15 p-4 text-sm font-medium text-[#b91c1c]">
                  {status.text}
                </div>
              )}
            </form>
          </div>

          {/* Direct Info Bento */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="rounded-[28px] bg-[#00364b] p-8 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9efcf1]">
                DIRECT CONTACT
              </p>
              <div className="mt-6 space-y-5 text-sm">
                <a
                  href={`mailto:${SITE_META.email}`}
                  className="cursor-area cursor-link flex items-center gap-3.5 text-[#dfe2d2] hover:text-[#9efcf1]"
                >
                  <Mail className="h-5 w-5 text-[#9efcf1]" />
                  <span>{SITE_META.email}</span>
                </a>
                <a
                  href={SITE_META.phoneHref}
                  className="cursor-area cursor-link flex items-center gap-3.5 text-[#dfe2d2] hover:text-[#9efcf1]"
                >
                  <Phone className="h-5 w-5 text-[#9efcf1]" />
                  <span>{SITE_META.phoneDisplay}</span>
                </a>
                <a
                  href={SITE_META.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-area cursor-external flex items-start gap-3.5 text-[#dfe2d2] hover:text-[#9efcf1]"
                >
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9efcf1]" />
                  <span>{SITE_META.location}</span>
                </a>
              </div>
            </div>

            <div className="rounded-[28px] bg-[#fffa78] p-8 text-black">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4" />
                <span>CORPORATE CREDENTIALS</span>
              </div>
              <h3 className="font-display mt-3 text-xl font-bold">
                {SITE_META.legalName}
              </h3>
              <p className="mt-2 text-xs font-medium opacity-80">
                CIN: {SITE_META.cin}
              </p>
              <p className="mt-2 text-xs leading-relaxed opacity-80">
                Registered Office: {SITE_META.registeredOffice}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
