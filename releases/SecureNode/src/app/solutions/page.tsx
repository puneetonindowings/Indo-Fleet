import Link from "next/link";
import { SOLUTIONS } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export default function SolutionsPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            SOLUTIONS ARCHITECTURE
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Modular cybersecurity systems built for modern scale.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#405c66]">
            Explore 10 specialized security solutions engineered for cloud
            workloads, networks, identities, endpoints, and governance.
          </p>
        </div>

        <div
          data-anim="up"
          className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {SOLUTIONS.map((sol, index) => (
            <Link
              key={sol.id}
              href={`/solutions/${sol.id}`}
              className="anim-up-item cursor-area cursor-arrow group flex flex-col justify-between rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#00364b] hover:bg-white hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold tracking-widest text-[#48798c]">
                  <span>{String(index + 1).padStart(2, "0")} / 10</span>
                  <span>SOLUTION</span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-bold text-[#06171d] group-hover:text-[#00364b]">
                  {sol.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#405c66]">
                  {sol.shortDesc}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e0d7] pt-4 text-xs">
                <span className="font-medium text-[#48798c]">
                  {sol.features.slice(0, 3).join(" • ")}
                </span>
                <span className="font-bold text-[#00364b]">
                  Details →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-16 flex justify-center">
          <MaterButton
            href="/contact"
            label="Architect Your Security Stack"
            variant="teal"
            cursorType="cursor-arrow"
          />
        </div>
      </div>
    </div>
  );
}
