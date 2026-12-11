import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { SOLUTIONS } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ id: s.id }));
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const solution = SOLUTIONS.find((s) => s.id === id);
  if (!solution) notFound();

  return (
    <div data-background="light" className="pt-14 pb-24">
      <div className="container-narrow">
        <Link
          href="/solutions"
          className="cursor-area cursor-link inline-flex items-center gap-2 text-sm font-semibold text-[#00364b] hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Solutions
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            SECURENODE SOLUTION
          </p>
          <h1
            data-anim="title"
            className="font-display mt-3 text-4xl font-extrabold tracking-tight text-black sm:text-5xl"
          >
            {solution.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            {solution.description}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[24px] bg-[#dfe2d2] p-7 text-[#06171d]">
            <h2 className="font-display text-lg font-bold">Challenges Solved</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {solution.challenges.map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#00364b]" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] bg-[#00364b] p-7 text-white">
            <h2 className="font-display text-lg font-bold text-[#9efcf1]">
              Key Features
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {solution.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9efcf1]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] bg-[#9efcf1] p-7 text-[#00364b]">
            <h2 className="font-display text-lg font-bold">Outcomes</h2>
            <ul className="mt-4 space-y-2.5 text-sm font-medium">
              {solution.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-[26px] bg-[#fffa78] p-8 text-black">
          <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-75">
            DEPLOYMENT IMPACT
          </p>
          <p className="font-display mt-3 text-xl font-bold sm:text-2xl">
            {solution.caseStudy}
          </p>
        </div>

        <div className="mt-12">
          <MaterButton
            href="/contact"
            label="Talk to a Solutions Architect"
            variant="teal"
            cursorType="cursor-arrow"
          />
        </div>
      </div>
    </div>
  );
}
