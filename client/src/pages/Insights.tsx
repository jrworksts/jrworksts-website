/**
 * Insights Page JRWorksTS
 * Hero: dark. All body content sections: white / light-gray.
 * Article cards link to /insights/:slug using shared articles data + DB articles.
 * DB articles (auto-published weekly) appear at the top; static articles follow.
 */

import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useFadeUp } from "@/hooks/useFadeUp";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Clock, ArrowRight } from "lucide-react";
import { articles as staticArticles } from "@/data/articles";
import { trpc } from "@/lib/trpc";

const categories = [
  "All",
  "Public Communication",
  "Digital Accessibility",
  "Program Engagement",
  "Digital Modernization",
  "Audience Research",
  "Higher Education",
  "Destination Experience",
  "Community Programs",
  "Government Teaming",
  "AI",
  "Automation",
];

export default function Insights() {
  const pageRef = useFadeUp();
  const [activeCategory, setActiveCategory] = useState("All");

  // Fetch DB-published articles (newest first)
  const { data: dbArticles = [] } = trpc.insights.list.useQuery();

  // Merge: DB articles first (newest), then static articles
  const allArticles = useMemo(() => {
    const dbMapped = dbArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      excerpt: a.excerpt,
      readTime: a.readTime,
      featured: a.featured,
      date: new Date(a.publishedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      isDb: true,
    }));
    const staticMapped = staticArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      excerpt: a.excerpt,
      readTime: a.readTime,
      featured: a.featured,
      date: a.date,
      isDb: false,
    }));
    // Sort static articles by date descending (newest first)
    const sortedStatic = [...staticMapped].sort((a, b) => {
      const parseDate = (d: string) => new Date(d + " 1").getTime() || 0;
      return parseDate(b.date) - parseDate(a.date);
    });
    return [...dbMapped, ...sortedStatic];
  }, [dbArticles]);

  const filtered =
    activeCategory === "All"
      ? allArticles
      : allArticles.filter((a) => a.category === activeCategory);

  const featured = allArticles.filter((a) => a.featured);

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#111111]">
      <SEO
        title="Insights | Public Communication, Digital Access, and Program Engagement | JRWorks"
        description="Practical insights on public communication, digital accessibility, program engagement, web modernization, audience research, and accountable digital delivery."
        canonical="/insights"
        ogType="website"
      />
      <Navigation />

      {/* Hero (stays dark) */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-[#111111]">
        <div className="absolute inset-0 dot-grid opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/80 to-[#111111]" />
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <div className="section-label mb-5">Knowledge for public purpose</div>
            <h1
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-4xl lg:text-6xl font-black tracking-tight text-white mb-6"
            >
              Insights &amp;
              <br />
              <span className="text-[#E8AE2D]">Practice Notes</span>
            </h1>
            <p
              className="text-white/55 text-xl leading-relaxed"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Practical thinking on public communication, digital accessibility, program engagement, web modernization, audience research, and the systems that help mission-led organizations deliver useful services.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Articles */}
      {activeCategory === "All" && featured.length > 0 && (
        <section className="py-16 bg-[#F8F8F8]">
          <div className="container">
            <div className="section-label mb-8">Featured</div>
            <div className="grid md:grid-cols-3 gap-6">
              {featured.slice(0, 3).map((article, i) => (
                <Link key={article.slug} href={`/insights/${article.slug}`}>
                  <div
                    className="bg-white border border-[#E8E8E8] rounded-xl p-7 hover:border-[#E8AE2D]/40 hover:shadow-md transition-all duration-250 group cursor-pointer h-full flex flex-col"
                    style={{ animation: `fadeInUp 0.35s ease-out ${i * 80}ms both` }}
                  >
                    <span
                      className="inline-block text-[#E8AE2D] text-xs font-bold tracking-widest uppercase bg-[#E8AE2D]/10 px-3 py-1 rounded mb-5 self-start"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      {article.category}
                    </span>
                    <h3
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                      className="text-[#111111] font-bold text-xl mb-4 leading-snug group-hover:text-[#E8AE2D] transition-colors flex-1"
                    >
                      {article.title}
                    </h3>
                    <p
                      className="text-[#666666] text-sm leading-relaxed mb-6"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {article.excerpt}
                    </p>
                    <div className="flex items-center justify-between mt-auto">
                      <div
                        className="flex items-center gap-2 text-[#999999] text-xs"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        <Clock size={12} />
                        {article.readTime}
                      </div>
                      <span
                        className="text-[#E8AE2D] text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        Read <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Filter + All Articles */}
      <section className="py-16 bg-white">
        <div className="container">
          {/* Filter */}
          <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded text-xs font-bold tracking-widest uppercase transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-[#E8AE2D] text-[#111111]"
                    : "bg-[#F8F8F8] text-[#666666] hover:text-[#111111] border border-[#E8E8E8]"
                }`}
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Articles Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article, i) => (
              <Link key={`${activeCategory}-${article.slug}`} href={`/insights/${article.slug}`}>
                <div
                  className="bg-white border border-[#E8E8E8] rounded-xl p-6 hover:border-[#E8AE2D]/40 hover:shadow-md transition-all duration-250 group cursor-pointer h-full flex flex-col"
                  style={{ animation: `fadeInUp 0.35s ease-out ${i * 60}ms both` }}
                >
                  <span
                    className="inline-block text-[#E8AE2D] text-xs font-bold tracking-widest uppercase bg-[#E8AE2D]/10 px-3 py-1 rounded mb-4 self-start"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    {article.category}
                  </span>
                  <h3
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                    className="text-[#111111] font-bold text-lg mb-3 leading-snug group-hover:text-[#E8AE2D] transition-colors flex-1"
                  >
                    {article.title}
                  </h3>
                  <p
                    className="text-[#666666] text-sm leading-relaxed mb-5"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {article.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div
                      className="flex items-center gap-2 text-[#999999] text-xs"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      <Clock size={12} />
                      {article.readTime}
                    </div>
                    <span
                      className="text-[#E8AE2D] text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      Read <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA (dark band) */}
      <section className="py-20 bg-[#111111]">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="section-label mb-5">Start the right conversation</div>
            <h2
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-3xl lg:text-4xl font-black text-white mb-6"
            >
              Discuss a communications or digital modernization project.
            </h2>
            <p
              className="text-white/60 text-lg mb-8"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Tell us about the public information, engagement, accessibility, or digital delivery outcome you need to improve. We will help identify the appropriate next step.
            </p>
            <Link
              href="/contact?request=project"
              className="inline-block bg-[#E8AE2D] text-[#111111] font-bold px-8 py-4 text-sm tracking-widest uppercase hover:bg-[#d49e20] transition-colors"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Discuss a Project
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
