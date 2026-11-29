import { ArrowRight, BarChart3, Check, FileText, GraduationCap, Megaphone, PanelsTopLeft, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { useFadeUp } from "@/hooks/useFadeUp";

const workstreams = [
  [Megaphone, "Enrollment communication and program marketing", "Message platforms, campaign strategy, paid and organic media, content, and outreach designed around the questions prospective students and working adults are actually asking."],
  [PanelsTopLeft, "Learner-facing websites and digital journeys", "Accessible program websites, landing pages, CMS implementation, content architecture, and UX that make program information easier to find and act on."],
  [BarChart3, "Audience research and campaign analytics", "Audience research, competitive analysis, performance reporting, and practical attribution structures tied to application, inquiry, and engagement signals."],
  [UsersRound, "Workforce and community engagement", "Stakeholder communication, public program outreach, workshops, and content that help workforce and community initiatives reach the people they are intended to serve."],
];

export default function HigherEducationPrograms() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="Higher Education and Programs | Enrollment, Digital Access, and Engagement | JRWorks" description="JRWorks helps higher education institutions and public programs with enrollment communication, program marketing, accessible digital content, audience research, campaign strategy, and performance insights." canonical="/higher-education-programs" ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow="Higher Education and Programs" title={<>Connect the right people to <span className="text-gold-gradient">the programs built for them.</span></>} description="JRWorks helps colleges, universities, workforce programs, and public initiatives communicate the value of their offerings, improve the learner-facing digital experience, and measure engagement with more clarity.">
          <PrimaryLink href="/contact?request=project">Discuss a Program or Communications Project</PrimaryLink>
          <SecondaryLink href="/contact?request=briefing">Schedule Capability Briefing</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-10"><div className="container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Program communication", "Clear information across channels"], ["Audience strategy", "Prospective students and working adults"], ["Accessible content", "Learner-facing web and document experiences"], ["Performance insight", "Campaign and engagement reporting"]].map(([title, detail]) => <div key={title} className="border-l border-white/10 pl-5 first:border-l-0 first:pl-0"><p className="font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-[#E8AE2D]">{title}</p><p className="mt-2 text-sm leading-relaxed text-white/55">{detail}</p></div>)}</div></section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><SectionHeading eyebrow="Program-facing capabilities" title="Marketing and digital delivery with public-program context." description="The work is not just about awareness. It is about making program information relevant, accessible, usable, and connected to the questions people need answered before they act." />
          <div className="grid gap-5 md:grid-cols-2">{workstreams.map(([Icon, title, description], index) => { const CardIcon = Icon as typeof Megaphone; return <article key={title as string} className="fade-up border border-[#E5E0D7] bg-white p-7 sm:p-8" style={{ transitionDelay: `${index * 55}ms` }}><CardIcon size={27} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><h2 className="mt-7 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{title as string}</h2><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description as string}</p></article>})}</div>
        </div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]"><div><p className="eyebrow-rule mb-5">A clearer engagement path</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Build the path from attention to informed action.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">Whether the goal is program awareness, enrollment communication, workforce participation, or public-program adoption, JRWorks helps create the communication and digital experience that supports the full journey.</p></div><div className="grid gap-3 sm:grid-cols-2">{[
          ["01", "Understand the audience", "Research likely audiences, questions, decision points, and digital behavior."],
          ["02", "Clarify the message", "Create a useful message platform and content system for program outcomes."],
          ["03", "Improve the experience", "Build accessible digital information, campaign assets, and learner-facing journeys."],
          ["04", "Measure and improve", "Use practical analytics and reporting to guide ongoing delivery decisions."],
        ].map(([number, title, description]) => <article key={number} className="border border-[#E5E0D7] bg-[#F7F5F0] p-6"><p className="font-['Montserrat'] text-xs font-black tracking-[0.12em] text-[#C88715]">{number}</p><h3 className="mt-5 font-['Montserrat'] text-base font-black text-[#111111]">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#635F58]">{description}</p></article>)}</div></div></div></section>

        <section className="bg-[#111111] py-20 sm:py-24"><div className="container"><div className="grid gap-8 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-11"><div><p className="eyebrow-rule mb-4">Plan your next program initiative</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">Let’s discuss the audience, program, and delivery goal.</h2><p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60">Share the program area, audience, anticipated timing, and the communications or digital workstream you are evaluating.</p></div><Link href="/contact?request=project" className="btn-gold justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Discuss a Program Project <ArrowRight size={16} aria-hidden="true" /></Link></div></div></section>
      </main>
      <Footer />
    </div>
  );
}

