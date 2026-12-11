import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { CAREERS } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export function generateStaticParams() {
  return CAREERS.map((c) => ({ id: c.id }));
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const role = CAREERS.find((c) => c.id === id);
  if (!role) notFound();

  return (
    <div data-background="light" className="pt-14 pb-24">
      <div className="container-narrow">
        <Link
          href="/careers"
          className="cursor-area cursor-link inline-flex items-center gap-2 text-sm font-semibold text-[#00364b] hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Careers
        </Link>

        <div className="mt-8">
          <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#48798c]">
            <span>{role.type}</span>
            <span>• {role.location}</span>
          </div>
          <h1
            data-anim="title"
            className="font-display mt-4 text-4xl font-extrabold tracking-tight text-black sm:text-5xl"
          >
            {role.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#405c66]">
            {role.description}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[24px] bg-[#00364b] p-8 text-white">
            <h2 className="font-display text-xl font-bold text-[#9efcf1]">
              Responsibilities
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {role.responsibilities.map((r) => (
                <li key={r} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fffa78]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] border border-[#d9d3c6] bg-[#f8f9f5] p-8">
            <h2 className="font-display text-xl font-bold text-[#06171d]">
              Requirements
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#405c66]">
              {role.requirements.map((r) => (
                <li key={r} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1ab6a4]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12">
          <MaterButton
            href="/careers#apply-form"
            label="Apply Now"
            variant="teal"
            cursorType="cursor-arrow"
          />
        </div>
      </div>
    </div>
  );
}
