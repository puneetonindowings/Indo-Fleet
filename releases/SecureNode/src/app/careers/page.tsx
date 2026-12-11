"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CAREERS } from "@/data/securenode";

export default function CareersPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: CAREERS[0].title,
    message: "",
  });
  const [status, setStatus] = useState<{
    type: "idle" | "submitting" | "success" | "error";
    text?: string;
  }>({ type: "idle" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: "career" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Submission failed." });
        return;
      }
      setStatus({
        type: "success",
        text: `Application received (${data.referenceId}). Our hiring team will reach out.`,
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        role: CAREERS[0].title,
        message: "",
      });
    } catch {
      setStatus({ type: "error", text: "Network error. Please try again." });
    }
  };

  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            CAREERS AT SECURENODE
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Learn, build &amp; defend global businesses.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            Join our security analysts, penetration testers, and SOC engineers
            working across modern cloud and enterprise environments.
          </p>
        </div>

        {/* Open Roles */}
        <div
          data-anim="up"
          className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          {CAREERS.map((role) => (
            <Link
              key={role.id}
              href={`/careers/${role.id}`}
              className="anim-up-item cursor-area cursor-arrow flex flex-col justify-between rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-8 transition hover:-translate-y-1 hover:bg-[#00364b] hover:text-white"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold opacity-75">
                  <span>{role.type}</span>
                  <span>{role.location}</span>
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold">
                  {role.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-80">
                  {role.description}
                </p>
              </div>
              <p className="mt-8 text-xs font-bold">View Role &amp; Apply →</p>
            </Link>
          ))}
        </div>

        {/* Application Form */}
        <div
          id="apply-form"
          className="mt-20 rounded-[28px] bg-[#00364b] p-8 text-white sm:p-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9efcf1]">
                APPLY NOW
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Send your application directly.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#cfe9e6]">
                Tell us about your security labs, CTF experience, or engineering
                projects. Include a GitHub, portfolio, or resume link in your
                cover letter.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 lg:col-span-7"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-2xl border border-[#214756] bg-[#06171d] px-4 py-3.5 text-sm text-white placeholder-[#6f8f9c] focus:border-[#9efcf1] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-2xl border border-[#214756] bg-[#06171d] px-4 py-3.5 text-sm text-white placeholder-[#6f8f9c] focus:border-[#9efcf1] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-2xl border border-[#214756] bg-[#06171d] px-4 py-3.5 text-sm text-white placeholder-[#6f8f9c] focus:border-[#9efcf1] focus:outline-none"
                />
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-2xl border border-[#214756] bg-[#06171d] px-4 py-3.5 text-sm text-white focus:border-[#9efcf1] focus:outline-none"
                >
                  {CAREERS.map((r) => (
                    <option key={r.id} value={r.title}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={4}
                required
                placeholder="Cover Letter / Resume or GitHub Link"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-2xl border border-[#214756] bg-[#06171d] px-4 py-3.5 text-sm text-white placeholder-[#6f8f9c] focus:border-[#9efcf1] focus:outline-none"
              />

              <button
                type="submit"
                disabled={status.type === "submitting"}
                className="cursor-area cursor-link rounded-full bg-[#fffa78] px-8 py-3.5 text-sm font-bold text-black transition hover:bg-[#9efcf1] disabled:opacity-60"
              >
                {status.type === "submitting"
                  ? "Submitting..."
                  : "Submit Application →"}
              </button>

              {status.text && (
                <p
                  className={`text-sm font-medium ${
                    status.type === "error" ? "text-[#ef4b4b]" : "text-[#9efcf1]"
                  }`}
                >
                  {status.text}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
