import {
  CheckCircle2,
  Eye,
  Lock,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
  Globe,
} from "lucide-react";
import { MaterButton } from "@/components/MaterButton";
import { SITE_META } from "@/data/securenode";

export default function AboutPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        {/* Hero */}
        <div className="max-w-4xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            ABOUT SECURENODE
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Digital trust built through proactive defense.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#405c66]">
            {SITE_META.whoWeAre}
          </p>
        </div>

        {/* Mission & Vision Bento */}
        <div
          data-anim="up"
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="anim-up-item rounded-[28px] bg-[#00364b] p-9 text-white">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9efcf1]">
              OUR MISSION
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold leading-snug">
              Prevent threats before they begin.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#cfe9e6]">
              To secure organizations with intelligent, automated digital
              protection and battle-tested engineering that eliminates blind
              spots before attackers find them.
            </p>
          </div>

          <div className="anim-up-item rounded-[28px] bg-[#fffa78] p-9 text-black">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-black/70">
              OUR VISION
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold leading-snug">
              Innovation without compromise.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-black/80">
              {SITE_META.vision}
            </p>
          </div>
        </div>

        {/* Our Approach */}
        <div className="mt-24">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            OUR APPROACH
          </p>
          <h2
            data-anim="title"
            className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl"
          >
            Four pillars of modern cyber resilience.
          </h2>
          <div
            data-anim="up"
            className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              {
                icon: Sparkles,
                title: "Adaptive Intelligence",
                desc: "Behavioral analytics and continuous threat feeds tuned to your stack.",
              },
              {
                icon: Lock,
                title: "Zero-Trust Security",
                desc: "Verify every identity, API call, and session with least-privilege controls.",
              },
              {
                icon: Eye,
                title: "Deep Threat Monitoring",
                desc: "24/7 telemetry correlation across endpoints, cloud workloads, and logs.",
              },
              {
                icon: Shield,
                title: "Identity Protection",
                desc: "Phishing-resistant MFA, SSO, and privileged access governance.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="anim-up-item rounded-[24px] border border-[#d9d3c6] bg-[#f8f9f5] p-7"
              >
                <item.icon className="h-7 w-7 text-[#00364b]" />
                <h3 className="font-display mt-5 text-xl font-bold text-[#06171d]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#405c66]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Why SecureNode Comparison */}
        <div className="mt-24">
          <h2
            data-anim="title"
            className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl"
          >
            Why SecureNode?
          </h2>
          <div
            data-anim="up"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <div className="anim-up-item rounded-[26px] bg-[#9efcf1] p-8 text-[#00364b]">
              <h3 className="font-display text-2xl font-extrabold">
                SecureNode Proactive Model
              </h3>
              <ul className="mt-6 space-y-3.5 text-sm font-medium">
                {[
                  "Intelligent Threat Detection & AI Triage",
                  "Manual + Automated Ethical Hacking & VAPT Audits",
                  "Hardened Multi-Cloud Infrastructure",
                  "24/7 SOC Monitoring & Rapid Containment",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="anim-up-item rounded-[26px] border border-[#d9d3c6] bg-[#dfe2d2] p-8 text-[#405c66]">
              <h3 className="font-display text-2xl font-extrabold text-[#06171d]">
                Traditional Reactive Approach
              </h3>
              <ul className="mt-6 space-y-3.5 text-sm">
                {[
                  "Reactive cleanup only after a breach occurs",
                  "Basic perimeter firewalls with internal blind spots",
                  "Slow manual incident triage and downtime",
                  "Disconnected logs with no actionable threat insights",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-3">
                    <ShieldAlert className="h-5 w-5 shrink-0 text-[#48798c]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Core Values + Corporate Details */}
        <div className="mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-[26px] bg-[#06171d] p-8 text-white lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9efcf1]">
              CORE VALUES
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { label: "Integrity", icon: Shield },
                { label: "Excellence", icon: CheckCircle2 },
                { label: "Innovation", icon: Sparkles },
                { label: "Collaboration", icon: Users },
                { label: "Global Impact", icon: Globe },
              ].map((val) => (
                <div
                  key={val.label}
                  className="flex items-center gap-2.5 rounded-2xl border border-[#214756] bg-[#081c23] px-4 py-3 text-sm font-semibold text-[#dfe2d2]"
                >
                  <val.icon className="h-4 w-4 text-[#fffa78]" />
                  <span>{val.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#48798c]">
                REGISTERED ENTITY
              </p>
              <h3 className="font-display mt-3 text-xl font-bold text-[#06171d]">
                {SITE_META.legalName}
              </h3>
              <p className="mt-2 text-xs text-[#405c66]">
                CIN: {SITE_META.cin}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#405c66]">
                {SITE_META.registeredOffice}
              </p>
            </div>
            <div className="mt-6">
              <MaterButton
                href="/contact"
                label="Work With Us"
                variant="teal"
                cursorType="cursor-arrow"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
