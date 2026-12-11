import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { BLOG_ARTICLES } from "@/data/securenode";
import { MaterButton } from "@/components/MaterButton";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((a) => ({ id: a.id }));
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = BLOG_ARTICLES.find((a) => a.id === id);
  if (!article) notFound();

  return (
    <div data-background="light" className="pt-14 pb-24">
      <div className="container-narrow">
        <Link
          href="/blog"
          className="cursor-area cursor-link inline-flex items-center gap-2 text-sm font-semibold text-[#00364b] hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Insights
        </Link>

        <article className="mt-8 rounded-[28px] border border-[#d9d3c6] bg-white p-8 sm:p-14">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#48798c]">
            <span className="text-[#00364b]">{article.category}</span>
            <span>• {article.date}</span>
            <span>• {article.readTime}</span>
          </div>

          <h1
            data-anim="title"
            className="font-display mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#06171d] sm:text-5xl"
          >
            {article.title}
          </h1>

          <p className="mt-4 text-sm font-medium text-[#48798c]">
            Written by <strong className="text-[#00364b]">{article.author}</strong>
          </p>

          <div className="relative mt-8 h-64 w-full overflow-hidden rounded-[22px] border border-[#d9d3c6] sm:h-80">
            <Image
              src={article.image}
              alt={article.title}
              fill
              className="object-cover"
            />
          </div>

          <div className="mt-10 space-y-6 text-base leading-relaxed text-[#2b3f47] sm:text-lg">
            {article.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-12 border-t border-[#ebece7] pt-8">
            <MaterButton
              href="/contact"
              label="Discuss This Topic With Our Team"
              variant="teal"
              cursorType="cursor-arrow"
            />
          </div>
        </article>
      </div>
    </div>
  );
}
