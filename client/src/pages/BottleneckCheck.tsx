import { ArrowRight, BarChart3, Bot, Check, Clock3, Megaphone, Settings2, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { useFadeUp } from "@/hooks/useFadeUp";

const reviewAreas = [
  [Megaphone, "Customer and market visibility", "Lead flow, outreach, brand communication, content, and the channels customers use to find and evaluate the business."],
  [UsersRound, "Customer follow-up and experience", "Response time, communication, onboarding, service handoffs, and the systems that shape repeat engagement."],
  [Settings2, "Operations and workflow", "Manual processes, recurring bottlenecks, handoffs, documentation, and opportunities to improve staff capacity."],
  [Bot, "Technology and automation", "Tools, integrations, practical automation, and ways to reduce repetitive work without introducing unnecessary complexity."],
  [BarChart3, "Data and decision support", "Reporting, KPIs, performance visibility, and the information leaders need to prioritize their next move."],
];

export default function BottleneckCheck() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="Commercial Services and Bottleneck Check | JRWorks Technical Solutions" description="The JRWorks Bottleneck Check is a secondary commercial assessment for private-sector organizations seeking practical help with communications, workflows, technology, and growth systems." canonical="/bottleneck-check" ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow="Commercial Services" title={<>A focused assessment for <span className="text-gold-gradient">private-sector growth and delivery.</span></>} description="The Bottleneck Check is a secondary JRWorks offer for qualified commercial organizations that want a structured conversation about communications, customer experience, workflow, technology, and decision support.">
          <Link href="/bottleneck-check/assessment" className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Start a Bottleneck Check <ArrowRight size={16} aria-hidden="true" /></Link>
          <SecondaryLink href="/contact?request=project">Discuss a Commercial Project</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-8"><div className="container flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-center sm:gap-10"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#E8AE2D]">Secondary commercial offer</p><p className="text-sm text-white/60">For hospitality, professional services, and other public-facing businesses seeking a practical operating and communications review.</p></div></section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><SectionHeading eyebrow="What we review" title="A structured view of the systems shaping growth and delivery." description="The assessment is designed to identify the areas worth prioritizing first. It is not a replacement for a full procurement, program, or public-sector capability conversation." />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{reviewAreas.map(([Icon, title, description], index) => { const CardIcon = Icon as typeof Megaphone; return <article key={title as string} className="fade-up border border-[#E5E0D7] bg-white p-7" style={{ transitionDelay: `${index * 50}ms` }}><CardIcon size={25} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><h2 className="mt-7 font-['Montserrat'] text-xl font-black tracking-tight text-[#111111]">{title as string}</h2><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description as string}</p></article>})}</div>
        </div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]"><div><p className="eyebrow-rule mb-5">A practical next step</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Clarity before a larger investment.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">The Bottleneck Check provides a focused way to discuss the business context, identify priority constraints, and consider whether a communications, digital, workflow, or technology project is the right next move.</p></div><div className="grid gap-3 sm:grid-cols-2">{[["01", "Complete the assessment", "Share basic context about the organization and what is currently getting in the way."], ["02", "Review priorities", "Identify the most relevant communications, customer, workflow, technology, or data questions."], ["03", "Discuss options", "Review practical improvement paths that match the organization’s current capacity and goals."], ["04", "Decide next steps", "Choose whether a scoped project, continued advisory work, or a different solution is appropriate."],].map(([number, title, description]) => <article key={number} className="border border-[#E5E0D7] bg-[#F7F5F0] p-6"><p className="font-['Montserrat'] text-xs font-black tracking-[0.12em] text-[#C88715]">{number}</p><h3 className="mt-5 font-['Montserrat'] text-base font-black text-[#111111]">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#635F58]">{description}</p></article>)}</div></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
