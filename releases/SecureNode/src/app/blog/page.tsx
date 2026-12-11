import Link from "next/link";
import Image from "next/image";
import { BLOG_ARTICLES } from "@/data/securenode";

export default function BlogPage() {
  return (
    <div data-background="light" className="pt-16 pb-24">
      <div className="container-mater">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#48798c]">
            CYBER INSIGHTS &amp; SECURITY TRENDS
          </p>
          <h1
            data-anim="title"
            className="font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.035em] text-black sm:text-6xl"
          >
            Stay ahead with security briefings &amp; engineering stories.
          </h1>
        </div>

        <div
          data-anim="up"
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {BLOG_ARTICLES.map((article) => (
            <Link
              key={article.id}
              href={`/blog/${article.id}`}
              className="anim-up-item cursor-area cursor-arrow group flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#d9d3c6] bg-[#f8f9f5] p-5 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-xl"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden rounded-[18px] bg-[#06171d]">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-2 pt-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#48798c]">
                    {article.category} • {article.readTime}
                  </span>
                  <h2 className="font-display mt-2 text-2xl font-bold leading-snug text-[#06171d] group-hover:text-[#00364b]">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#405c66]">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#e0e0d7] px-2 pt-4 text-xs text-[#48798c]">
                <span>
                  {article.author} • {article.date}
                </span>
                <span className="font-bold text-[#00364b]">Read More →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
