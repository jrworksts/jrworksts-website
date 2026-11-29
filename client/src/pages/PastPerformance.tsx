import { ArrowRight, CheckCircle2, FileCheck2, FileSearch, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink } from "@/components/PublicPageSections";
import { selectedExperience } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

export default function PastPerformance() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="Past Performance | Documented Supportable Scope | JRWorks Technical Solutions" description="Review documented JRWorks supportable scope across community program support and web, application, maintenance, and technical delivery, presented with responsible verification context." canonical="/past-performance" ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow="Past Performance" title={<>Documented scope, presented with <span className="text-gold-gradient">care and context.</span></>} description="JRWorks presents supportable scope, delivery approach, relevance, and verification context with care. We do not publish client names, testimonials, ratings, performance figures, or reference contacts unless the details are documented, accurate, and authorized for release.">
          <PrimaryLink href="/capability-statements">View Capability Statements</PrimaryLink>
          <SecondaryLink href="/contact?request=briefing">Schedule a Capability Briefing</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-9"><div className="container grid gap-4 sm:grid-cols-3">{[[FileSearch, "Challenge", "The public, program, or audience need."], [FileCheck2, "Solution", "The workstream and delivery approach."], [ShieldCheck, "Outcome and relevance", "Only verified, attributable outcomes or qualitative operational results."]].map(([Icon, title, detail]) => { const FeatureIcon = Icon as typeof FileSearch; return <div key={title as string} className="flex gap-4 border-l border-white/10 pl-5 first:border-l-0 first:pl-0"><FeatureIcon size={21} strokeWidth={1.55} className="mt-0.5 shrink-0 text-[#E8AE2D]" aria-hidden="true" /><div><p className="font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-white">{title as string}</p><p className="mt-2 text-sm leading-relaxed text-white/55">{detail as string}</p></div></div>})}</div></section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><div className="mb-14 max-w-3xl"><p className="eyebrow-rule mb-5">Documented supportable scope</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Relevant to community, public-facing digital, and mission-led delivery needs.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">Public detail is intentionally controlled. These summaries reflect signed support documentation on file and make clear what is not available for public representation. Before any procurement submission, JRWorks verifies the solicitation's reference rules, customer eligibility, recency, permission, and official contact requirements.</p></div>
          <div className="space-y-6">{selectedExperience.map((experience, index) => <article key={experience.id} className="fade-up overflow-hidden border border-[#E5E0D7] bg-white" style={{ transitionDelay: `${index * 60}ms` }}><div className="border-b border-[#E5E0D7] bg-[#111111] px-7 py-6 sm:px-9"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8AE2D]">{experience.category}</p><h2 className="mt-3 font-['Montserrat'] text-2xl font-black tracking-tight text-white sm:text-3xl">{experience.title}</h2></div><div className="grid gap-px bg-[#E5E0D7] md:grid-cols-2 xl:grid-cols-4">{[["Challenge", experience.challenge], ["Solution", experience.solution], ["Outcome", experience.outcome], ["Relevance", experience.relevance]].map(([label, copy]) => <div key={label} className="bg-white p-7"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#C88715]">{label}</p><p className="mt-4 text-sm leading-relaxed text-[#57534E]">{copy}</p></div>)}</div><div className="flex flex-col gap-3 border-t border-[#E5E0D7] bg-[#F7F5F0] px-7 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-9"><p className="max-w-3xl text-xs leading-relaxed text-[#6E685F]"><span className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D3934]">Verification status: </span>{experience.verification}</p><Link href="/contact?request=briefing" className="shrink-0 rounded-sm font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.1em] text-[#111111] hover:text-[#C88715] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Discuss relevance <ArrowRight size={14} className="ml-1 inline" aria-hidden="true" /></Link></div></article>)}</div>
        </div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-9 lg:grid-cols-[1fr_1fr]"><div><p className="eyebrow-rule mb-5">Responsible proof</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">The right evidence depends on the procurement and the permission to share it.</h2></div><div className="grid gap-3 sm:grid-cols-2">{["We validate client names, quotes, results, and reference permissions before publishing them.", "We describe confidential or limited-release work in a way that protects partners and stays accurate.", "We can provide relevant detail, scope documentation, and approved references through the appropriate procurement process.", "We do not use fabricated testimonials, ratings, client endorsements, or unsupported performance figures."].map((item) => <div key={item} className="flex gap-3 border border-[#E5E0D7] bg-[#F7F5F0] p-5 text-sm leading-relaxed text-[#3D3934]"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />{item}</div>)}</div></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
