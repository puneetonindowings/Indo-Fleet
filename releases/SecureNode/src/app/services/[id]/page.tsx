import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { SERVICES } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ id: s.id }));
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = SERVICES.find((s) => s.id === id);
  if (!service) notFound();

  return (
    <div data-background="light" className="pt-14 pb-24">
      <div className="container-narrow">
        <Link
          href="/services"
          className="cursor-area cursor-link inline-flex items-center gap-2 text-sm font-semibold text-[#00364b] hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>

        <div className="mt-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            {service.tag}
          </span>
          <h1
            data-anim="title"
            className="font-display mt-3 text-4xl font-extrabold tracking-tight text-black sm:text-6xl"
          >
            {service.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            {service.description}
          </p>
          <div className="relative mt-8 h-64 w-full overflow-hidden rounded-[26px] border border-[#d9d3c6] sm:h-80">
            <Image
              src={service.image}
              alt={service.title}
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[26px] bg-[#00364b] p-8 text-white">
            <h2 className="font-display text-2xl font-bold text-[#9efcf1]">
              Key Benefits
            </h2>
            <ul className="mt-5 space-y-3 text-sm">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fffa78]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-8">
            <h2 className="font-display text-2xl font-bold text-[#06171d]">
              Included Scope &amp; Features
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#405c66]">
              {service.features.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1ab6a4]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-[26px] bg-[#fffa78] p-8 text-black">
          <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-75">
            PROVEN IMPACT // CASE STUDY
          </p>
          <p className="font-display mt-3 text-xl font-bold leading-snug sm:text-2xl">
            {service.caseStudy}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {service.industries.map((ind) => (
              <span
                key={ind}
                className="rounded-full bg-black/10 px-3 py-1 text-xs font-semibold"
              >
                {ind}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <MaterButton
            href="/contact"
            label={`Book ${service.title}`}
            variant="teal"
            cursorType="cursor-arrow"
          />
          <MaterButton
            href="/solutions"
            label="Explore Solutions"
            variant="outline"
          />
        </div>
      </div>
    </div>
  );
}
