import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, Clock, Calendar, Tag } from "lucide-react";
import { articles as staticArticles } from "@/data/articles";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO, { buildArticleSchema, buildBreadcrumbSchema } from "@/components/SEO";
import { trpc } from "@/lib/trpc";
import { isSearchFocusedInsightCategory } from "@shared/seo";

/** Shared body section renderer — used for both static and DB articles */
function ArticleBody({ body }: { body: unknown[] }) {
  return (
    <div className="prose prose-lg max-w-none">
      {body.map((section: unknown, index: number) => {
        const s = section as { type: string; content?: string; items?: string[] };

        if (s.type === "heading") {
          return (
            <h2
              key={index}
              className="text-2xl md:text-3xl font-black text-[#111111] mt-12 mb-4 leading-tight"
            >
              {s.content}
            </h2>
          );
        }

        if (s.type === "subheading") {
          return (
            <h3
              key={index}
              className="text-xl font-bold text-[#111111] mt-8 mb-3"
            >
              {s.content}
            </h3>
          );
        }

        if (s.type === "paragraph") {
          return (
            <p
              key={index}
              className="text-[#444444] text-lg leading-relaxed mb-6"
            >
              {s.content}
            </p>
          );
        }

        if (s.type === "callout") {
          return (
            <blockquote
              key={index}
              className="border-l-4 border-[#E8AE2D] bg-[#FDF8EC] pl-6 pr-6 py-5 my-8 rounded-r-sm"
            >
              <p className="text-[#333333] text-lg font-medium leading-relaxed italic">
                {s.content}
              </p>
            </blockquote>
          );
        }

        if (s.type === "list" && s.items) {
          return (
            <ul key={index} className="space-y-3 mb-6 pl-2">
              {s.items.map((item: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-[#444444] text-lg leading-relaxed">
                  <span className="w-2 h-2 rounded-full bg-[#E8AE2D] mt-2.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (s.type === "image") {
          const imgSection = s as { type: string; src?: string; alt?: string; caption?: string };
          return (
            <figure key={index} className="my-10">
              <img
                src={imgSection.src}
                alt={imgSection.alt || ""}
                className="w-full rounded-sm object-cover"
              />
              {imgSection.caption && (
                <figcaption className="text-sm text-[#888888] text-center mt-3 italic">
                  {imgSection.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
}

/** Author bio block */
function AuthorBio() {
  return (
    <section className="bg-white py-12 px-6 border-t border-[#EEEEEE]">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start gap-6 p-8 bg-[#F8F8F8] rounded-xl border border-[#EEEEEE]">
          <img
            src="/assets/jeremy-wells_dbcd0616.png"
            alt="Jeremy Wells"
            className="w-16 h-16 rounded-full object-cover shrink-0"
          />
          <div>
            <p
              className="text-xs font-bold tracking-widest uppercase text-[#E8AE2D] mb-1"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Written by
            </p>
            <h3
              className="text-lg font-black text-[#111111] mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Jeremy Wells
            </h3>
            <p
              className="text-[#555555] text-sm leading-relaxed"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Jeremy Wells is an entrepreneur, nonprofit founder, and technology strategist who helps businesses and everyday people use technology to reach their goals. Through JRWorks Technical Solutions, he works with organizations to remove operational bottlenecks, build smarter systems, and put the right tools to work so growth does not require adding complexity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** CTA section */
function ArticleCTA() {
  return (
    <section className="bg-[#F8F8F8] py-16 px-6 border-t border-[#EEEEEE]">
      <div className="max-w-3xl mx-auto text-center">
        <p className="section-label text-[#E8AE2D] mb-4">Continue the conversation</p>
        <h2 className="text-3xl md:text-4xl font-black text-[#111111] mb-4">
          Discuss a communications or digital delivery need.
        </h2>
        <p className="text-[#666666] text-lg mb-8 max-w-xl mx-auto">
          Tell us about the public information, accessibility, engagement, technology, or program delivery outcome you need to improve. We will help identify the appropriate next step.
        </p>
        <Link
          href="/contact?request=project"
          className="inline-block bg-[#E8AE2D] text-[#111111] font-bold px-8 py-4 text-sm tracking-widest uppercase hover:bg-[#d49e20] transition-colors"
        >
          Discuss a Project
        </Link>
      </div>
    </section>
  );
}

/** DB-published article view (fetched via tRPC) */
function DbArticleView({ slug }: { slug: string }) {
  const { data: article, isLoading } = trpc.insights.bySlug.useQuery({ slug });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (isLoading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-[#888888]">Loading article...</div>
        </div>
        <Footer />
      </>
    );
  }

  if (!article) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-4xl font-black text-[#111111] mb-4">Article Not Found</h1>
          <p className="text-[#666666] mb-8">
            The article you are looking for does not exist or may have been moved.
          </p>
          <Link href="/insights">
            <button className="inline-flex items-center gap-2 bg-[#E8AE2D] text-[#111111] font-bold px-6 py-3 rounded-sm hover:bg-[#d49e20] transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Insights
            </button>
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const dateStr = new Date(article.publishedAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <SEO
        title={article.title}
        description={article.excerpt}
        canonical={`/insights/${article.slug}`}
        ogType="article"
        articlePublishedTime={article.publishedAt.toISOString()}
        articleAuthor="Jeremy Wells"
        noIndex={!isSearchFocusedInsightCategory(article.category)}
        jsonLd={[
          buildArticleSchema({
            title: article.title,
            description: article.excerpt,
            slug: article.slug,
            datePublished: article.publishedAt.toISOString(),
            dateModified: article.publishedAt.toISOString(),
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: article.title, path: `/insights/${article.slug}` },
          ]),
        ]}
      />
      <Navigation />

      {/* Hero */}
      <section className="bg-[#111111] pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href="/insights">
            <button className="inline-flex items-center gap-2 text-[#E8AE2D] text-sm font-semibold tracking-widest uppercase mb-8 hover:opacity-80 transition-opacity">
              <ArrowLeft className="w-4 h-4" />
              Back to Insights
            </button>
          </Link>

          <div className="inline-block bg-[#E8AE2D] text-[#111111] text-xs font-bold tracking-widest uppercase px-3 py-1 mb-6">
            {article.category}
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-6">
            {article.title}
          </h1>

          <p className="text-xl text-[#AAAAAA] leading-relaxed mb-8">
            {article.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#888888]">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {dateStr}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {article.readTime}
            </span>
            <span className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              {article.category}
            </span>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <ArticleBody body={article.body} />
        </div>
      </section>

      <AuthorBio />
      <ArticleCTA />

      <Footer />
    </>
  );
}

/** Static article view (from articles.ts data file) */
function StaticArticleView({ slug }: { slug: string }) {
  const article = staticArticles.find((a) => a.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-4xl font-black text-[#111111] mb-4">Article Not Found</h1>
          <p className="text-[#666666] mb-8">
            The article you are looking for does not exist or may have been moved.
          </p>
          <Link href="/insights">
            <button className="inline-flex items-center gap-2 bg-[#E8AE2D] text-[#111111] font-bold px-6 py-3 rounded-sm hover:bg-[#d49e20] transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Insights
            </button>
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const related = staticArticles
    .filter((a) => a.category === article.category && a.slug !== article.slug)
    .slice(0, 3);

  return (
    <>
      <SEO
        title={article.title}
        description={article.excerpt}
        canonical={`/insights/${article.slug}`}
        ogType="article"
        articlePublishedTime={article.date}
        articleAuthor="Jeremy Wells"
        noIndex={!isSearchFocusedInsightCategory(article.category)}
        jsonLd={[
          buildArticleSchema({
            title: article.title,
            description: article.excerpt,
            slug: article.slug,
            datePublished: article.date,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: article.title, path: `/insights/${article.slug}` },
          ]),
        ]}
      />
      <Navigation />

      {/* Hero */}
      <section className="bg-[#111111] pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href="/insights">
            <button className="inline-flex items-center gap-2 text-[#E8AE2D] text-sm font-semibold tracking-widest uppercase mb-8 hover:opacity-80 transition-opacity">
              <ArrowLeft className="w-4 h-4" />
              Back to Insights
            </button>
          </Link>

          <div className="inline-block bg-[#E8AE2D] text-[#111111] text-xs font-bold tracking-widest uppercase px-3 py-1 mb-6">
            {article.category}
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-6">
            {article.title}
          </h1>

          <p className="text-xl text-[#AAAAAA] leading-relaxed mb-8">
            {article.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#888888]">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {article.date}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {article.readTime}
            </span>
            <span className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              {article.category}
            </span>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <ArticleBody body={article.body} />
        </div>
      </section>

      <AuthorBio />
      <ArticleCTA />

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="bg-white py-16 px-6 border-t border-[#EEEEEE]">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-black text-[#111111] mb-8">
              More in {article.category}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link key={rel.slug} href={`/insights/${rel.slug}`}>
                  <div className="bg-[#F8F8F8] border border-[#EEEEEE] p-6 rounded-sm hover:border-[#E8AE2D] hover:shadow-md transition-all cursor-pointer group h-full flex flex-col">
                    <div className="inline-block bg-[#E8AE2D] text-[#111111] text-xs font-bold tracking-widest uppercase px-2 py-0.5 mb-3 self-start">
                      {rel.category}
                    </div>
                    <h3 className="text-base font-bold text-[#111111] leading-snug mb-3 group-hover:text-[#E8AE2D] transition-colors">
                      {rel.title}
                    </h3>
                    <p className="text-sm text-[#666666] leading-relaxed mb-4 flex-1 line-clamp-3">
                      {rel.excerpt}
                    </p>
                    <span className="text-xs text-[#888888]">{rel.readTime}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </>
  );
}

/** Top-level router: checks DB first, falls back to static */
export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();

  // If slug matches a static article, render it immediately without a DB query
  const isStatic = staticArticles.some((a) => a.slug === slug);

  if (isStatic) {
    return <StaticArticleView slug={slug!} />;
  }

  // Otherwise assume it's a DB article
  return <DbArticleView slug={slug!} />;
}
