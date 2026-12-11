import { SITE_META } from "@/data/securenode";

export default function PricingPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-narrow">
        <div className="rounded-[28px] border border-[#d9d3c6] bg-white p-8 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#48798c]">
            BILLING &amp; REFUNDS
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-[#06171d]">
            Pricing &amp; Refund Policy
          </h1>
          <p className="mt-4 text-sm text-[#48798c]">
            Last Updated: December 2026
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2b3f47] sm:text-base">
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              1. Pricing Structure
            </h2>
            <p>
              Every security audit, managed SOC engagement, and web engineering
              project is scoped via formal quotation based on target assets,
              complexity, and delivery timelines.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              2. Advance &amp; Milestones
            </h2>
            <p>
              Custom engagements typically require a 30–50% advance payment
              prior to kickoff, with remaining milestones billed upon verified
              deliverables.
            </p>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              3. Refund Eligibility
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Full refund if project work has not yet commenced.</li>
              <li>
                Partial pro-rata refund if cancelled in early stages (&lt; 30%
                completion).
              </li>
              <li>
                No refunds for completed audit reports, delivered modules, or
                third-party software licenses.
              </li>
            </ul>
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              4. Billing Support
            </h2>
            <p>
              For billing or refund requests, contact{" "}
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
