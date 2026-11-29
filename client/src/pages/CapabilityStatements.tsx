import { ArrowLeft, ArrowRight, BadgeCheck, Check, Download, FileText, ShieldCheck } from "lucide-react";
import { Link, useParams } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO, { buildBreadcrumbSchema } from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { capabilityStatements, getCapabilityStatement } from "@/data/capabilityStatements";
import { credentials } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

const generalCapabilityStatementUrl = "/assets/JRWorks_Capability_Statement_bccdb41f.pdf";

function GeneralStatementDownload() {
  return (
    <a
      href={generalCapabilityStatementUrl}
      download
      className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]"
    >
      Download General Agency Profile <Download size={16} aria-hidden="true" />
    </a>
  );
}

export function CapabilityStatementsHub() {
  const pageRef = useFadeUp();

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Capability Statements | Public Communications, Digital Access, and Program Delivery | JRWorks"
        description="Open a procurement-ready JRWorks capability statement for strategic communications, web modernization, accessibility, research, program engagement, or place and visitor experience."
        canonical="/capability-statements"
        ogType="website"
        jsonLd={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Capability Statements", path: "/capability-statements" },
        ])}
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Capability Statements"
          title={<>Choose the workstream. Open the <span className="text-gold-gradient">right statement.</span></>}
          description="Each statement summarizes the services, typical deliverables, public-facing outcome, relevant NAICS, and delivery context for a defined JRWorks capability. Use the general agency profile when you need a concise company-wide overview."
        >
          <GeneralStatementDownload />
          <SecondaryLink href="/contact?request=briefing">Schedule a Capability Briefing</SecondaryLink>
        </PageHero>

        <section className="bg-white py-16 sm:py-20">
          <div className="container">
            <div className="grid gap-8 border border-[#E5E0D7] bg-[#F7F5F0] p-7 sm:p-9 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-[#E8AE2D]"><FileText size={27} strokeWidth={1.55} aria-hidden="true" /></div>
              <div>
                <p className="section-label mb-3">General agency profile</p>
                <h2 className="font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111] sm:text-3xl">Start here for an organization-wide procurement overview.</h2>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#635F58]">The general profile covers JRWorks Technical Solutions LLC, agency credentials, core capabilities, relevant codes, selected experience context, and direct contact information. Category statements below make the scope more specific when you are evaluating a defined workstream.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="Six workstreams" title="Open the statement that matches the requirement." description="Each card opens a direct, one-page PDF capability statement for that workstream. The documents are ready to save, share, or attach to market-research and procurement files." />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {capabilityStatements.map((statement, index) => (
                <a key={statement.id} href={statement.documentUrl} target="_blank" rel="noreferrer" className="fade-up group flex min-h-[22rem] flex-col border border-[#E5E0D7] bg-white p-7 transition-colors hover:border-[#E8AE2D] hover:bg-[#FFFDF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] sm:p-8" style={{ transitionDelay: `${index * 45}ms` }}>
                  <div className="flex items-start justify-between gap-5"><span className="font-['Montserrat'] text-xs font-black tracking-[0.15em] text-[#C88715]">{statement.number}</span><FileText size={22} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /></div>
                  <h2 className="mt-8 font-['Montserrat'] text-xl font-black leading-tight tracking-tight text-[#111111]">{statement.label}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#635F58]">{statement.description}</p>
                  <p className="mt-5 border-t border-[#EAE5DC] pt-5 text-xs leading-relaxed text-[#756F66]">{statement.audience}</p>
                  <span className="mt-auto pt-7 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors group-hover:text-[#C88715]">Open PDF capability statement <ArrowRight size={14} className="ml-1 inline" aria-hidden="true" /></span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function CapabilityStatementDetail() {
  const pageRef = useFadeUp();
  const { statementId } = useParams<{ statementId: string }>();
  const statement = getCapabilityStatement(statementId);

  if (!statement) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] text-[#111111]">
        <Navigation />
        <main className="flex min-h-[70vh] items-center justify-center px-6 pt-24 text-center">
          <div className="max-w-xl"><p className="eyebrow-rule mb-5">Capability statement</p><h1 className="font-['Montserrat'] text-4xl font-black tracking-tight">That capability statement is not available.</h1><p className="mt-5 text-base leading-relaxed text-[#635F58]">Choose a current JRWorks workstream statement or return to the general capabilities page.</p><Link href="/capability-statements" className="btn-gold mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">View Capability Statements <ArrowRight size={16} aria-hidden="true" /></Link></div>
        </main>
        <Footer />
      </div>
    );
  }

  const contactHref = `/contact?request=capabilities&workstream=${encodeURIComponent(statement.workstream)}`;
  const pageTitle = `${statement.label} Capability Statement | JRWorks`;
  const pageDescription = `${statement.description} Review typical deliverables, outcome, relevant NAICS, and delivery context for this JRWorks workstream.`;

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={statement.path}
        ogType="website"
        jsonLd={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Capability Statements", path: "/capability-statements" },
          { name: statement.label, path: statement.path },
        ])}
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow={`Capability Statement ${statement.number}`}
          title={<>{statement.label} for <span className="text-gold-gradient">public-facing work.</span></>}
          description={statement.description}
        >
          <PrimaryLink href={contactHref}>Request Capability Follow-Up</PrimaryLink>
          <a href={generalCapabilityStatementUrl} download className="btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Download General Agency Profile <Download size={16} aria-hidden="true" /></a>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-8 sm:py-10">
          <div className="container grid gap-5 sm:grid-cols-3">
            <div className="border-l border-white/10 pl-5 first:border-l-0 first:pl-0"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">Audience fit</p><p className="mt-3 text-sm leading-relaxed text-white/65">{statement.audience}</p></div>
            <div className="border-l border-white/10 pl-5"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">Public-facing outcome</p><p className="mt-3 text-sm font-semibold leading-relaxed text-white">{statement.outcome}</p></div>
            <div className="border-l border-white/10 pl-5"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">Relevant NAICS</p><div className="mt-3 flex flex-wrap gap-2">{statement.naics.map((code) => <span key={code} className="rounded-full border border-[#E8AE2D]/35 px-2.5 py-1 font-['Montserrat'] text-[10px] font-bold tracking-[0.08em] text-white">{code}</span>)}</div></div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container grid gap-12 lg:grid-cols-[0.78fr_1.22fr]">
            <div><p className="eyebrow-rule mb-5">Scope at a glance</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Typical services and deliverables.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">This statement is a concise workstream overview for early market research, procurement planning, and teaming conversations. Final deliverables are defined by the applicable scope, timeline, and acceptance criteria.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">{statement.deliverables.map((deliverable) => <div key={deliverable} className="flex gap-3 border border-[#E5E0D7] bg-[#F7F5F0] p-5 text-sm leading-relaxed text-[#3D3934]"><Check size={17} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />{deliverable}</div>)}</div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <article className="border-l-4 border-[#E8AE2D] bg-white p-8 sm:p-10"><p className="section-label mb-5">Delivery context</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111]">Designed to move from a defined need to useful delivery.</h2><p className="mt-5 text-base leading-relaxed text-[#57534E]">{statement.deliveryContext}</p><Link href={statement.relatedServicePath} className="mt-8 inline-flex items-center gap-2 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] hover:text-[#C88715] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Explore related services <ArrowRight size={14} aria-hidden="true" /></Link></article>
            <article className="border border-[#E5E0D7] bg-[#111111] p-8 sm:p-10"><p className="eyebrow-rule mb-5">Agency context</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">A qualified workstream within one accountable agency structure.</h2><ul className="mt-7 space-y-4">{[
              "SBA HUBZone Certified and CMBL Registered.",
              `UEI ${credentials.uei} and CAGE ${credentials.cage}.`,
              "Integrated 10-person full-time in-house agency structure across Account Direction, Strategy, Content and Creative, and Digital Media.",
              "Scope-based delivery controls, feedback points, quality review, and practical handoff aligned to the engagement.",
            ].map((item) => <li key={item} className="flex gap-3 text-sm leading-relaxed text-white/65"><BadgeCheck size={17} className="mt-0.5 shrink-0 text-[#E8AE2D]" aria-hidden="true" />{item}</li>)}</ul></article>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="border border-[#E5E0D7] bg-[#F7F5F0] p-8 sm:p-10 lg:flex lg:items-end lg:justify-between lg:gap-12"><div className="max-w-3xl"><p className="section-label mb-4">Next step</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Move from capability review to a scoped conversation.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">{statement.nextStep} The follow-up form will open with this workstream selected.</p></div><div className="mt-8 flex flex-col gap-3 lg:mt-0"><Link href={contactHref} className="btn-gold justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">Discuss This Workstream <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/capability-statements" className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#CFC8BD] px-5 py-3 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.1em] text-[#111111] transition-colors hover:border-[#E8AE2D] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]"><ArrowLeft size={15} aria-hidden="true" />All Capability Statements</Link></div></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
