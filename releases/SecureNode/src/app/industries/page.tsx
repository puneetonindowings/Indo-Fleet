import Link from "next/link";
import { INDUSTRIES } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export default function IndustriesPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            INDUSTRIES WE SERVE
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Sector-specific defense &amp; compliance expertise.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            Every industry carries unique threat models and compliance mandates.
            We tailor security controls around your exact operational reality.
          </p>
        </div>

        <div
          data-anim="up"
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {INDUSTRIES.map((ind) => (
            <Link
              key={ind.id}
              href={`/industries/${ind.id}`}
              className="anim-up-item cursor-area cursor-arrow group flex flex-col justify-between rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-8 transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#00364b] hover:text-white"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#48798c]">
                  {ind.metric}
                </span>
                <h2 className="font-display mt-3 text-2xl font-bold">
                  {ind.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-80">
                  {ind.shortDesc}
                </p>
              </div>
              <p className="mt-8 text-xs font-bold">View Playbook →</p>
            </Link>
          ))}
        </div>

        <div className="mt-16 flex justify-center">
          <MaterButton
            href="/contact"
            label="Discuss Your Industry Requirements"
            variant="teal"
            cursorType="cursor-arrow"
          />
        </div>
      </div>
    </div>
  );
}
