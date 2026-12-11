import { SITE_META } from "@/data/securenode";

export default function TermsPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-narrow">
        <div className="rounded-[28px] border border-[#d9d3c6] bg-white p-8 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#48798c]">
            LEGAL
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-[#06171d]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-4 text-sm text-[#48798c]">
            Last Updated: December 2026
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2b3f47] sm:text-base">
            <p>
              These Terms &amp; Conditions govern your access and use of the
              website, consulting engagements, and digital solutions offered by{" "}
              <strong>{SITE_META.legalName}</strong> ({SITE_META.name}).
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              1. Acceptable Use
            </h2>
            <p>
              You agree not to misuse this website, attempt unauthorized system
              access, reverse-engineer proprietary assets, or distribute harmful
              code.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              2. Confidentiality &amp; Engagements
            </h2>
            <p>
              All penetration testing, vulnerability reports, and architecture
              details shared under active engagements are protected by mutual
              confidentiality obligations and formal scope authorizations.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              3. Governing Law &amp; Contact
            </h2>
            <p>
              Governed by Indian law under the jurisdiction of courts in Uttar
              Pradesh, India. Contact:{" "}
              <a
                href={`mailto:${SITE_META.email}`}
                className="font-semibold text-[#00364b] underline"
              >
                {SITE_META.email}
              </a>{" "}
              • {SITE_META.location}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
