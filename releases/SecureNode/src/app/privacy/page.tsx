import { SITE_META } from "@/data/securenode";

export default function PrivacyPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-narrow">
        <div className="rounded-[28px] border border-[#d9d3c6] bg-white p-8 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#48798c]">
            LEGAL
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-[#06171d]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-[#48798c]">
            Last Updated: December 2026
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2b3f47] sm:text-base">
            <p>
              At <strong>{SITE_META.name}</strong> ({SITE_META.legalName}), we
              are committed to protecting your privacy and ensuring the security
              of your personal data.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              1. Information We Collect
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Personal Information:</strong> Name, email address,
                phone number, and organization details submitted via inquiry or
                career forms.
              </li>
              <li>
                <strong>Technical Information:</strong> Browser metadata,
                session logs, and essential telemetry needed for security and
                availability.
              </li>
            </ul>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              2. How We Use Information
            </h2>
            <p>
              We use submitted information strictly to respond to security audit
              inquiries, deliver contracted services, and evaluate job
              applications. SecureNode does <strong>not</strong> sell personal
              information to third parties.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              3. Contact
            </h2>
            <p>
              For privacy inquiries, email{" "}
              <a
                href={`mailto:${SITE_META.email}`}
                className="font-semibold text-[#00364b] underline"
              >
                {SITE_META.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
