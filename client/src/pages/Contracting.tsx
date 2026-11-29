import { ArrowRight, BadgeCheck, Building2, Check, FileText, Landmark, Mail, Phone, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { credentials } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

const profileRows = [
  ["Legal Business Name", credentials.legalName],
  ["DBA", credentials.dba],
  ["Primary Contact", "Jeremy Wells, Account Director"],
  ["Email", credentials.email],
  ["Phone", credentials.phone],
  ["Business Address", credentials.address],
  ["UEI", credentials.uei],
  ["CAGE Code", credentials.cage],
  ["Primary NAICS", credentials.primaryNaics],
  ["Certifications", "SBA HUBZone Certified and CMBL Registered"],
];

export default function Contracting() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Contracting and Credentials | SBA HUBZone Certified Agency | JRWorks"
        description="JRWorks Technical Solutions LLC is an SBA HUBZone Certified, CMBL-registered full-service agency with UEI MG94GX7CLA77 and CAGE 22WX4."
        canonical="/contracting"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Contracting and Credentials"
          title={<>A clear, accountable partner for <span className="text-gold-gradient">public-sector delivery.</span></>}
          description="JRWorks provides a concise agency profile, defined workstreams, and an integrated in-house delivery structure to help procurement teams, program owners, and teaming partners evaluate fit with confidence."
        >
          <PrimaryLink href="/capability-statements">View Capability Statements</PrimaryLink>
          <SecondaryLink href="/contact?request=teaming">Explore Teaming Opportunities</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E5E0D7]">
          <div className="bg-[#151513] py-9 sm:py-10">
            <div className="container">
              <p className="mb-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8AE2D]">Credentials at a glance</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["SBA HUBZone", "Certified"],
                ["CMBL", "Registered"],
                ["UEI", credentials.uei],
                ["CAGE", credentials.cage],
              ].map(([label, value]) => <div key={label} className="border border-white/10 bg-white/[0.035] px-5 py-4"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8AE2D]">{label}</p><p className="mt-2 font-['Montserrat'] text-base font-black text-white">{value}</p></div>)}
            </div>
            </div>
          </div>
          <div className="bg-white py-10 sm:py-12">
            <div className="container">
              <div className="grid items-start gap-8 text-center sm:grid-cols-[0.9fr_1.65fr_0.9fr] sm:gap-6">
                <figure className="flex flex-col items-center">
                  <img src="/assets/certification-mark_ead4d41f.png" alt="Certification mark supplied by JRWorks" className="h-32 max-w-full object-contain sm:h-36" />
                  <figcaption className="mt-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#4B4843]">Supplier credential documentation</figcaption>
                </figure>
                <figure className="flex flex-col items-center">
                  <img src="/assets/awarded-vendor-logo_eb518a2a.png" alt="Awarded vendor logo supplied by JRWorks" className="h-32 max-w-full object-contain sm:h-36" />
                  <figcaption className="mt-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#4B4843]">Awarded vendor status</figcaption>
                </figure>
                <figure className="flex flex-col items-center">
                  <img src="/assets/HUBZoneCertified_a8efe1de.png" alt="SBA HUBZone Certified" className="h-32 max-w-full object-contain sm:h-36" />
                  <figcaption className="mt-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#4B4843]">SBA HUBZone Certified</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="Company profile" title="Verified company information." description="Use the information below for early market research, supplier registration, outreach, or a capability discussion. Formal representations should follow the requirements of the applicable solicitation." />
            <div className="overflow-x-auto border border-[#E5E0D7] bg-white">
              <table className="w-full min-w-[650px] text-left">
                <thead className="border-b border-[#E5E0D7] bg-[#111111]"><tr><th scope="col" className="px-6 py-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">Profile item</th><th scope="col" className="px-6 py-4 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">JRWorks information</th></tr></thead>
                <tbody>{profileRows.map(([label, value]) => <tr key={label} className="border-b border-[#EEE9E0] last:border-0"><th scope="row" className="w-[38%] px-6 py-5 font-['Montserrat'] text-sm font-bold text-[#111111]">{label}</th><td className="px-6 py-5 text-sm leading-relaxed text-[#57534E]">{value}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-12 lg:grid-cols-2">
              <article className="border-l-4 border-[#E8AE2D] bg-[#F7F5F0] p-8 sm:p-10"><p className="section-label mb-5">Delivery model</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111]">Integrated in-house agency capability.</h2><p className="mt-5 text-base leading-relaxed text-[#57534E]">JRWorks delivers all services through an integrated in-house team structure across Account Direction, Strategy, Content and Creative, and Digital Media. All capabilities are maintained in house, ensuring seamless execution and a single accountable partner.</p><ul className="mt-7 space-y-3">{["Defined scope and accountable workstream ownership", "Collaborative communication with procurement and program stakeholders", "Coordinated strategy, creative, digital, and reporting delivery", "Documented handoff and delivery materials aligned to the engagement"].map((item) => <li key={item} className="flex gap-3 text-sm leading-relaxed text-[#3D3934]"><Check size={16} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />{item}</li>)}</ul></article>
              <article className="border border-[#E5E0D7] bg-[#111111] p-8 sm:p-10"><p className="eyebrow-rule mb-5">Procurement conversations</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">Start with the information your team needs.</h2><p className="mt-5 text-base leading-relaxed text-white/60">Download a concise agency profile, open a category-specific statement, schedule a briefing, or send the scope, procurement route, and timing you are evaluating. We will route the inquiry to the appropriate agency lead.</p><div className="mt-8 space-y-3"><a href="/assets/JRWorks_Capability_Statement_bccdb41f.pdf" download className="btn-gold w-full justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Download General Agency Profile <ArrowRight size={16} aria-hidden="true" /></a><Link href="/capability-statements" className="btn-ghost w-full justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">View Category Statements <ArrowRight size={16} aria-hidden="true" /></Link><Link href="/contact?request=briefing" className="btn-ghost w-full justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Schedule Capability Briefing <ArrowRight size={16} aria-hidden="true" /></Link></div></article>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container"><div className="grid gap-4 md:grid-cols-3">{[
            [FileText, "Capabilities statement", "A concise agency profile covering core capabilities, credentials, relevant codes, selected experience, and contact information. Download the current version for market research or procurement files."],
            [ShieldCheck, "Compliance documentation", "JRWorks provides requested documentation in response to the applicable solicitation, agreement, or partner due diligence process. We do not make unsupported certification or authorization claims."],
            [BadgeCheck, "Teaming support", "Prime contractors and technical partners can contact JRWorks to discuss a defined communications, web, accessibility, research, training, or engagement workstream."],
          ].map(([Icon, title, description]) => { const CardIcon = Icon as typeof FileText; return <article key={title as string} className="border border-[#E5E0D7] bg-white p-7"><CardIcon size={24} strokeWidth={1.6} className="text-[#E8AE2D]" aria-hidden="true" /><h2 className="mt-6 font-['Montserrat'] text-xl font-black tracking-tight text-[#111111]">{title as string}</h2><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description as string}</p></article>})}</div></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
