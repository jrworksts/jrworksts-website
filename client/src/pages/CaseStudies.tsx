/**
 * Case Studies Index Page
 * Imports from shared caseStudies data file.
 * Each card links to /case-studies/:slug for the full detail page.
 */

import { useState } from "react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { ArrowRight, TrendingUp } from "lucide-react";
import { caseStudies } from "@/data/caseStudies";

const categories = ["All", "AI", "Automation", "Software", "Marketing Systems", "Operations"];

export default function CaseStudies() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered =
    activeCategory === "All"
      ? caseStudies
      : caseStudies.filter((s) => s.category === activeCategory);

  return (
    <>
      <SEO
                title="Case Studies | Real Results for Real Businesses"
        description="See how we helped The Exchange Restaurant grow from $500K to $1.5M, a law firm achieve 1,000x website traffic, and other organizations solve their biggest operational and growth challenges."
        canonical="/case-studies"
        ogType="website"
      />
      <Navigation />

      {/* Hero */}
      <section className="bg-[#111111] pt-24 pb-20">
        <div className="container max-w-5xl mx-auto px-4 pt-12">
          <div className="section-label text-[#E8AE2D] mb-6">Case Studies</div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
            Real Problems.
            <br />
            <span className="text-[#E8AE2D]">Real Results.</span>
          </h1>
          <p className="text-xl text-[#BBBBBB] max-w-2xl leading-relaxed">
            Every engagement starts with a problem worth solving. Here is what happened when we got to work.
          </p>
        </div>
      </section>

      {/* Filter */}
      <section className="bg-white border-b border-[#E5E5E5] sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto py-4 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 text-sm font-semibold whitespace-nowrap transition-colors flex-shrink-0 ${
                  activeCategory === cat
                    ? "bg-[#E8AE2D] text-[#111111]"
                    : "border border-[#DDDDDD] text-[#666666] hover:border-[#E8AE2D] hover:text-[#111111]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Case Study Grid */}
      <section className="bg-[#F8F8F8] py-20">
        <div className="container max-w-5xl mx-auto px-4">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-[#888888]">No case studies in this category yet.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {filtered.map((study) => (
                <Link key={study.slug} href={`/case-studies/${study.slug}`}>
                  <div className="bg-white border border-[#E5E5E5] overflow-hidden hover:border-[#E8AE2D] hover:shadow-lg transition-all duration-300 cursor-pointer group">
                    {/* Hero Image */}
                    {study.heroImage && (
                      <div className="h-52 overflow-hidden">
                        <img
                          src={study.heroImage}
                          alt={study.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}

                    <div className="p-8">
                      {/* Category + Metric */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[#E8AE2D] text-xs font-black tracking-widest uppercase">
                          {study.category}
                        </span>
                        <div className="flex items-center gap-1 text-[#111111]">
                          <TrendingUp className="w-4 h-4 text-[#E8AE2D]" />
                          <span className="font-black text-lg">{study.metric}</span>
                          <span className="text-xs text-[#888888] ml-1">{study.metricLabel}</span>
                        </div>
                      </div>

                      <h3 className="text-xl font-black text-[#111111] leading-tight mb-3 group-hover:text-[#E8AE2D] transition-colors">
                        {study.title}
                      </h3>

                      <p className="text-[#666666] text-sm leading-relaxed mb-6 line-clamp-3">
                        {study.tagline}
                      </p>

                      {/* Before / After Snippet */}
                      <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="bg-[#FFF8E7] p-3">
                          <div className="text-[#E8AE2D] text-xs font-bold uppercase mb-1">Before</div>
                          <p className="text-[#666666] text-xs leading-relaxed line-clamp-3">{study.before}</p>
                        </div>
                        <div className="bg-[#111111] p-3">
                          <div className="text-[#E8AE2D] text-xs font-bold uppercase mb-1">After</div>
                          <p className="text-white text-xs leading-relaxed line-clamp-3">{study.after}</p>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-[#F0F0F0]">
                        <div className="text-[#888888] text-xs">{study.industry} · {study.timeline}</div>
                        <div className="flex items-center gap-1 text-[#E8AE2D] text-sm font-bold group-hover:gap-2 transition-all">
                          Read Full Story <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#111111] py-20">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <div className="section-label text-[#E8AE2D] mb-4">Your Turn</div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-6">
            Ready to Become a Case Study?
          </h2>
          <p className="text-[#BBBBBB] text-lg mb-10 max-w-2xl mx-auto">
            Every result on this page started with one conversation. Tell us what you are dealing with and we will tell you what we can do about it.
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

      <Footer />
    </>
  );
}
