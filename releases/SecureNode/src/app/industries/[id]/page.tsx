import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { INDUSTRIES } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ id: i.id }));
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const industry = INDUSTRIES.find((i) => i.id === id);
  if (!industry) notFound();

  return (
    <div data-background="light" className="pt-14 pb-24">
      <div className="container-narrow">
        <Link
          href="/industries"
          className="cursor-area cursor-link inline-flex items-center gap-2 text-sm font-semibold text-[#00364b] hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Industries
        </Link>

        <div className="mt-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            {industry.metric}
          </span>
          <h1
            data-anim="title"
            className="font-display mt-3 text-4xl font-extrabold tracking-tight text-black sm:text-6xl"
          >
            {industry.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            {industry.overview}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[24px] bg-[#dfe2d2] p-7">
            <h2 className="font-display text-lg font-bold text-[#06171d]">
              Key Challenges
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#405c66]">
              {industry.challenges.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] bg-[#00364b] p-7 text-white">
            <h2 className="font-display text-lg font-bold text-[#9efcf1]">
              Our Approach
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {industry.approach.map((a) => (
                <li key={a} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fffa78]" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] bg-[#9efcf1] p-7 text-[#00364b]">
            <h2 className="font-display text-lg font-bold">Key Benefits</h2>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              {industry.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-[26px] bg-[#06171d] p-8 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9efcf1]">
            SECTOR CASE STUDY
          </p>
          <p className="font-display mt-3 text-xl font-bold leading-snug sm:text-2xl">
            {industry.caseStudy}
          </p>
        </div>

        <div className="mt-12">
          <MaterButton
            href="/contact"
            label="Talk to Our Experts"
            variant="teal"
            cursorType="cursor-arrow"
          />
        </div>
      </div>
    </div>
  );
}
