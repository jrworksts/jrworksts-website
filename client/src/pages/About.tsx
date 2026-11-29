import { ArrowRight, Check, Compass, HeartHandshake, Landmark, Lightbulb, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { CredentialsStrip, PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { credentials } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

const values = [
  ["01", "Make public information useful", "We translate complex programs, services, and decisions into communication and digital experiences people can understand and use."],
  ["02", "Design for access", "We apply accessibility-aware thinking to websites, content, documents, and interactions because public-facing work should be usable by more people."],
  ["03", "Connect strategy to delivery", "We bring planning, creative, media, web, research, and reporting together so the work can move from intent to implementation."],
  ["04", "Stay accountable to the outcome", "We keep the delivery focused on the audience, program, and measurable objective the organization needs to support."],
];

export default function About() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="About JRWorks | SBA HUBZone Certified Full-Service Agency" description="JRWorks Technical Solutions LLC is an SBA HUBZone Certified full-service agency providing public communication, digital access, research, engagement, accessibility, and program delivery support." canonical="/about" ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow="About JRWorks" title={<>An integrated agency partner for <span className="text-gold-gradient">public-facing work.</span></>} description="JRWorks Technical Solutions LLC is a Texas-based full-service agency that brings communications, digital delivery, accessibility, research, and engagement capabilities together for organizations with mission-critical public, program, and audience needs.">
          <PrimaryLink href="/capability-statements">View Capability Statements</PrimaryLink>
          <SecondaryLink href="/contracting">Review Credentials</SecondaryLink>
        </PageHero>
        <CredentialsStrip />

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><div className="grid gap-12 lg:grid-cols-[0.86fr_1.14fr]"><div><p className="eyebrow-rule mb-5">Agency perspective</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">The work in front of public-purpose organizations is rarely a single-discipline problem.</h2></div><div className="space-y-5 text-base leading-relaxed text-[#57534E]"><p>Public agencies, higher education institutions, destination organizations, community programs, and mission-led partners often need more than a website, an ad campaign, a report, or a single tool. They need clear communication, digital access, audience understanding, and a delivery path that connects all of those pieces.</p><p>JRWorks is structured to meet that reality. Our integrated in-house agency model connects Account Direction, Strategy, Content and Creative, and Digital Media so clients can work with a single accountable partner across the workstream.</p><p>Jeremy Wells serves as Account Director and Strategy Lead. JRWorks maintains a full-service in-house agency capability and approaches every engagement as a coordinated delivery responsibility, not a collection of disconnected tasks.</p></div></div></div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><SectionHeading eyebrow="What guides the work" title="Clear communication. Useful technology. Responsible delivery." description="The agency is grounded in a practical standard: help organizations make their information, services, and programs easier for the right people to access, understand, and act on." />
          <div className="grid gap-4 md:grid-cols-2">{values.map(([number, title, description], index) => <article key={number} className="fade-up border border-[#E5E0D7] bg-[#F7F5F0] p-7 sm:p-8" style={{ transitionDelay: `${index * 50}ms` }}><p className="font-['Montserrat'] text-xs font-black tracking-[0.12em] text-[#C88715]">{number}</p><h3 className="mt-7 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{title}</h3><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description}</p></article>)}</div>
        </div></section>

        <section className="bg-[#111111] py-20 sm:py-24"><div className="container"><div className="grid gap-10 lg:grid-cols-[1fr_1fr]"><div><p className="eyebrow-rule mb-5">Where we focus</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white sm:text-4xl">Built for the organizations that connect communities, places, and opportunity.</h2><p className="mt-5 text-base leading-relaxed text-white/60">JRWorks works with public agencies, higher education and workforce programs, destination organizations, community and economic-development groups, nonprofits, government primes, and public-facing service organizations.</p></div><div className="grid gap-3 sm:grid-cols-2">{[[Landmark, "Public agencies", "Communication, access, outreach, reporting, and program delivery."], [Compass, "Higher education and programs", "Enrollment, learner-facing digital experiences, and engagement."], [UsersRound, "Community and economic development", "Stakeholder communication, technology, program visibility, and capacity."], [HeartHandshake, "Partners and public-facing organizations", "Defined workstreams, teaming, visitor experience, and campaigns."],].map(([Icon, title, description]) => { const CardIcon = Icon as typeof Landmark; return <div key={title as string} className="border border-white/10 bg-white/[0.035] p-6"><CardIcon size={23} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><h3 className="mt-5 font-['Montserrat'] text-base font-black text-white">{title as string}</h3><p className="mt-3 text-sm leading-relaxed text-white/55">{description as string}</p></div>})}</div></div></div></section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><div className="border-l-4 border-[#E8AE2D] bg-white p-8 sm:p-10 lg:flex lg:items-end lg:justify-between lg:gap-10"><div><p className="section-label mb-4">Connect with JRWorks</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111]">Start with the workstream, program, or procurement path you are evaluating.</h2><p className="mt-4 max-w-3xl text-base leading-relaxed text-[#635F58]">Request a capability statement, schedule a briefing, request an accessibility review, discuss a project, or explore a teaming opportunity.</p></div><Link href="/contact" className="btn-gold mt-7 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] lg:mt-0">Contact JRWorks <ArrowRight size={16} aria-hidden="true" /></Link></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
