import { Accessibility, ArrowRight, BarChart3, Check, MapPinned, Megaphone, PanelsTopLeft, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { CredentialsStrip, PageHero, PrimaryLink, SecondaryLink } from "@/components/PublicPageSections";
import { capabilityStatements } from "@/data/capabilityStatements";
import { useFadeUp } from "@/hooks/useFadeUp";

const iconMap = { Megaphone, PanelsTopLeft, Accessibility, ChartNoAxesCombined: BarChart3, UsersRound, MapPinned };

export default function Capabilities() {
  const pageRef = useFadeUp();

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Capabilities | Public Communications, Digital Access, Research, and Modernization | JRWorks"
        description="Explore JRWorks' procurement-ready capabilities in strategic communications, web and digital modernization, accessibility, research, program engagement, and place-based experience."
        canonical="/capabilities"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Capabilities"
          title={<>Integrated agency capability for <span className="text-gold-gradient">public-facing work.</span></>}
          description="JRWorks brings communications, creative, web, accessibility, research, and engagement capabilities together around the outcome your organization needs to deliver."
        >
          <PrimaryLink href="/capability-statements">View Capability Statements</PrimaryLink>
          <SecondaryLink href="/contracting">Review Contracting Profile</SecondaryLink>
        </PageHero>
        <CredentialsStrip />

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <div className="mb-14 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <div><p className="eyebrow-rule mb-5">Workstreams</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Six capabilities. One accountable agency partner.</h2></div>
              <p className="max-w-2xl text-base leading-relaxed text-[#635F58]">Engagements can be scoped as a defined workstream, a coordinated campaign, a digital modernization project, or an integrated delivery package. We maintain capabilities in house across account direction, strategy, content and creative, and digital media.</p>
            </div>

            <div className="space-y-5">
              {capabilityStatements.map((capability, index) => {
                const Icon = iconMap[capability.icon];
                return (
                  <article key={capability.id} id={capability.id} className="fade-up scroll-mt-28 border border-[#E6E1D7] bg-white p-7 sm:p-9 lg:p-10" style={{ transitionDelay: `${index * 45}ms` }}>
                    <div className="grid gap-8 lg:grid-cols-[0.65fr_1fr_0.85fr] lg:gap-10">
                      <div>
                        <div className="flex items-center justify-between"><Icon size={28} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><span className="font-['Montserrat'] text-xs font-bold tracking-[0.13em] text-[#111111]/35">{capability.number}</span></div>
                        <h3 className="mt-7 font-['Montserrat'] text-2xl font-black leading-tight tracking-tight text-[#111111]">{capability.title}</h3>
                        <p className="mt-4 text-sm leading-relaxed text-[#635F58]">{capability.description}</p>
                      </div>
                      <div>
                        <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]/45">Typical services and deliverables</p>
                        <ul className="mt-5 space-y-3">
                          {capability.deliverables.map((item) => <li key={item} className="flex gap-3 text-sm leading-relaxed text-[#3D3934]"><Check size={16} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />{item}</li>)}
                        </ul>
                      </div>
                      <div className="border-t border-[#E6E1D7] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                        <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]/45">Audience outcome</p>
                        <p className="mt-4 font-['Montserrat'] text-lg font-bold leading-snug text-[#111111]">{capability.outcome}</p>
                        <div className="mt-7"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#111111]/45">Relevant NAICS</p><div className="mt-3 flex flex-wrap gap-2">{capability.naics.map((code) => <span key={code} className="credential-chip !bg-[#F7F5F0] !text-[#8D5A0B]">{code}</span>)}</div></div>
                        <a href={capability.documentUrl} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:text-[#C88715] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Open PDF capability statement <ArrowRight size={14} aria-hidden="true" /></a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-[#111111] py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-10 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_0.9fr] lg:p-11">
              <div><p className="eyebrow-rule mb-5">Accessibility by design</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white sm:text-4xl">Digital accessibility is a service line and a delivery standard.</h2><p className="mt-5 max-w-2xl text-base leading-relaxed text-white/60">JRWorks offers accessibility reviews, document remediation, Section 508 support, and WCAG-aware design. We use accurate, scope-based language and do not claim universal compliance without documented review.</p></div>
              <div className="flex flex-col justify-end gap-3 lg:items-start"><Link href="/accessibility" className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Explore Accessibility Services <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/contact?request=accessibility" className="btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Request an Accessibility Review <ArrowRight size={16} aria-hidden="true" /></Link></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
