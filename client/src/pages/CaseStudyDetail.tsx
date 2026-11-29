import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, Clock, TrendingUp, CheckCircle, ChevronRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { caseStudies } from "@/data/caseStudies";
import SEO, { buildBreadcrumbSchema } from "@/components/SEO";

export default function CaseStudyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const study = caseStudies.find((c) => c.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!study) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-[#111111] mb-4">Case Study Not Found</h1>
            <p className="text-[#666666] mb-8">The case study you are looking for does not exist.</p>
            <Link href="/case-studies">
              <button className="bg-[#E8AE2D] text-[#111111] font-bold px-8 py-3 hover:bg-[#d4991f] transition-colors">
                Back to Case Studies
              </button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const related = caseStudies.filter((c) => c.slug !== study.slug).slice(0, 3);

  return (
    <>
      <SEO
        title={`${study.client} | Case Study`}
        description={study.tagline}
        canonical={`/case-studies/${study.slug}`}
        ogType="article"
        ogImage={study.heroImage}
        jsonLd={[
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Case Studies", path: "/case-studies" },
            { name: study.client, path: `/case-studies/${study.slug}` },
          ]),
        ]}
      />
      <Navigation />

      {/* Hero */}
      <section className="relative bg-[#111111] pt-24 pb-0 overflow-hidden">
        <div className="container max-w-5xl mx-auto px-4 pt-12 pb-16">
          <Link href="/case-studies">
            <button className="flex items-center gap-2 text-[#E8AE2D] text-sm font-semibold tracking-widest uppercase mb-8 hover:opacity-80 transition-opacity">
              <ArrowLeft className="w-4 h-4" />
              All Case Studies
            </button>
          </Link>

          <div className="flex items-center gap-3 mb-6">
            <span className="section-label text-[#E8AE2D]">{study.category}</span>
            <span className="text-[#444444]">·</span>
            <span className="text-[#888888] text-sm">{study.industry}</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-6 max-w-4xl">
            {study.title}
          </h1>

          <p className="text-xl text-[#BBBBBB] max-w-3xl leading-relaxed mb-12">
            {study.tagline}
          </p>

          {/* Key Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-[#333333] pt-10">
            <div>
              <div className="text-3xl font-black text-[#E8AE2D]">{study.metric}</div>
              <div className="text-[#888888] text-sm mt-1">{study.metricLabel}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-lg">
                <Clock className="w-5 h-5 text-[#E8AE2D]" />
                {study.timeline}
              </div>
              <div className="text-[#888888] text-sm mt-1">Timeline</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg">{study.client}</div>
              <div className="text-[#888888] text-sm mt-1">Client</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg">{study.investment}</div>
              <div className="text-[#888888] text-sm mt-1">Engagement Type</div>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        {study.heroImage && (
          <div className="w-full h-80 md:h-[480px] overflow-hidden">
            <img
              src={study.heroImage}
              alt={study.title}
              className="w-full h-full object-cover opacity-80"
            />
          </div>
        )}
      </section>

      {/* Before / After */}
      <section className="bg-white py-20">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#FFF8E7] border border-[#E8AE2D]/30 p-8">
              <div className="text-[#E8AE2D] font-black text-sm tracking-widest uppercase mb-4">Before</div>
              <p className="text-[#444444] leading-relaxed">{study.before}</p>
            </div>
            <div className="bg-[#111111] p-8">
              <div className="text-[#E8AE2D] font-black text-sm tracking-widest uppercase mb-4">After</div>
              <p className="text-white leading-relaxed">{study.after}</p>
            </div>
          </div>
        </div>
      </section>

      {/* The Challenge */}
      <section className="bg-[#F8F8F8] py-20">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="max-w-3xl">
            <div className="section-label text-[#E8AE2D] mb-4">The Challenge</div>
            <h2 className="text-3xl md:text-4xl font-black text-[#111111] mb-8">
              What We Were Solving
            </h2>
            {study.challenge.split("\n\n").map((para, i) => (
              <p key={i} className="text-[#444444] leading-relaxed text-lg mb-6">
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="bg-white py-20">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="section-label text-[#E8AE2D] mb-4">Our Approach</div>
          <h2 className="text-3xl md:text-4xl font-black text-[#111111] mb-12">
            How We Solved It
          </h2>
          <div className="space-y-6">
            {study.approach.map((step, i) => {
              const [title, ...rest] = step.split(": ");
              const body = rest.join(": ");
              return (
                <div key={i} className="flex gap-6 items-start">
                  <div className="w-10 h-10 bg-[#E8AE2D] text-[#111111] font-black text-sm flex items-center justify-center flex-shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="font-bold text-[#111111] text-lg mb-1">{title}</div>
                    {body && <p className="text-[#666666] leading-relaxed">{body}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="bg-[#111111] py-20">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="section-label text-[#E8AE2D] mb-4">The Results</div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-12">
            What Changed
          </h2>

          {/* Stat Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {study.detailResults.map((r, i) => (
              <div key={i} className="border border-[#333333] p-6">
                <div className="text-2xl font-black text-[#E8AE2D] mb-2">{r.value}</div>
                <div className="text-[#888888] text-sm">{r.label}</div>
              </div>
            ))}
          </div>

          {/* Results List */}
          <div className="grid md:grid-cols-2 gap-4 mb-12">
            {study.results.map((result, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#E8AE2D] flex-shrink-0 mt-0.5" />
                <span className="text-[#CCCCCC] leading-relaxed">{result}</span>
              </div>
            ))}
          </div>

          {/* ROI Statement */}
          <div className="border-l-4 border-[#E8AE2D] pl-8 py-2">
            <div className="text-[#E8AE2D] font-black text-sm tracking-widest uppercase mb-3">ROI Summary</div>
            <p className="text-white text-lg leading-relaxed">{study.roi}</p>
          </div>
        </div>
      </section>

      {/* Quote */}
      {study.quote && (
        <section className="bg-[#FFF8E7] py-20">
          <div className="container max-w-4xl mx-auto px-4 text-center">
            <div className="text-6xl text-[#E8AE2D] font-serif leading-none mb-6">"</div>
            <blockquote className="text-2xl md:text-3xl font-bold text-[#111111] leading-relaxed mb-8 italic">
              {study.quote.text}
            </blockquote>
            <div className="text-[#666666] font-semibold">{study.quote.attribution}</div>
          </div>
        </section>
      )}

      {/* Services Used */}
      <section className="bg-white py-16">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="section-label text-[#E8AE2D] mb-4">Services Used</div>
          <div className="flex flex-wrap gap-3">
            {study.servicesUsed.map((s, i) => (
              <Link key={i} href="/solutions">
                <span className="border border-[#E8AE2D] text-[#111111] font-semibold px-5 py-2 text-sm hover:bg-[#E8AE2D] transition-colors cursor-pointer">
                  {s}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Lesson Learned */}
      <section className="bg-[#F8F8F8] py-16">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="max-w-3xl">
            <div className="section-label text-[#E8AE2D] mb-4">Lesson Learned</div>
            <p className="text-[#444444] text-xl leading-relaxed">{study.lesson}</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#111111] py-20">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <div className="section-label text-[#E8AE2D] mb-4">Ready to Write Your Story?</div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-6">
            Let's Build Your Case Study
          </h2>
          <p className="text-[#BBBBBB] text-lg mb-10 max-w-2xl mx-auto">
            Every result on this page started with a conversation. Tell us what you are dealing with and we will tell you what we can do about it.
          </p>
          <a
            href="https://api.leadconnectorhq.com/widget/bookings/jts-discovery-call"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-[#E8AE2D] text-[#111111] font-black px-10 py-4 text-sm tracking-widest uppercase hover:bg-[#d4991f] transition-colors"
          >
            Schedule Discovery Call
          </a>
        </div>
      </section>

      {/* Related Case Studies */}
      {related.length > 0 && (
        <section className="bg-white py-20">
          <div className="container max-w-5xl mx-auto px-4">
            <div className="section-label text-[#E8AE2D] mb-4">More Case Studies</div>
            <h2 className="text-2xl font-black text-[#111111] mb-10">More Results We Have Delivered</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.slug} href={`/case-studies/${r.slug}`}>
                  <div className="border border-[#E5E5E5] p-6 hover:border-[#E8AE2D] transition-colors cursor-pointer group">
                    {r.heroImage && (
                      <div className="h-40 overflow-hidden mb-4">
                        <img src={r.heroImage} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                    )}
                    <div className="text-[#E8AE2D] text-xs font-bold tracking-widest uppercase mb-2">{r.category}</div>
                    <h3 className="font-bold text-[#111111] text-sm leading-snug mb-3 group-hover:text-[#E8AE2D] transition-colors">{r.title}</h3>
                    <div className="flex items-center gap-1 text-[#E8AE2D] text-xs font-semibold">
                      Read More <ChevronRight className="w-3 h-3" />
                    </div>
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
