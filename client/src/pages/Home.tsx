import {
  Accessibility,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  FileText,
  Landmark,
  MapPinned,
  Megaphone,
  PanelsTopLeft,
  UsersRound,
} from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO, { buildOrganizationSchema, buildWebSiteSchema } from "@/components/SEO";
import { CredentialsStrip, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { capabilityStatements } from "@/data/capabilityStatements";
import { audiences, credentials, selectedExperience } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

const iconMap = { Megaphone, PanelsTopLeft, Accessibility, ChartNoAxesCombined: BarChart3, UsersRound, MapPinned };
const audienceIcons = { Landmark, GraduationCap: Building2, Compass: MapPinned, HeartHandshake: UsersRound, Network: UsersRound, Building2 };

export default function Home() {
  const pageRef = useFadeUp();

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Public Communication, Digital Access, and Program Impact | JRWorks Technical Solutions"
        description="JRWorks Technical Solutions LLC is an SBA HUBZone Certified full-service agency helping public agencies, higher education, destination organizations, and mission-led programs communicate clearly, improve digital access, and deliver measurable results."
        canonical="/"
        ogType="website"
        jsonLd={[buildOrganizationSchema(), buildWebSiteSchema()]}
      />
      <Navigation />

      <main>
        <section className="relative overflow-hidden bg-[#111111] pb-16 pt-36 sm:pt-44 lg:pb-20">
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-35" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-white/5" />
          <div className="pointer-events-none absolute -right-20 top-16 h-[34rem] w-[34rem] rounded-full border border-[#E8AE2D]/15" />
          <div className="container relative">
            <div className="grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="max-w-4xl">
                <p className="eyebrow-rule mb-6">Public purpose. Accountable delivery.</p>
                <h1 className="font-['Montserrat'] text-[2.75rem] font-black leading-[0.94] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl">
                  Public Communication.<br />
                  <span className="text-gold-gradient">Digital Access.</span><br />
                  Measurable <span className="text-gold-gradient">Program Impact.</span>
                </h1>
                <p className="mt-8 max-w-3xl text-lg leading-relaxed text-white/65 sm:text-xl">
                  JRWorks Technical Solutions LLC is an SBA HUBZone Certified full-service agency that helps public agencies, higher-education institutions, destination organizations, and mission-led programs communicate clearly, improve digital access, engage the right audiences, and deliver measurable results.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <PrimaryLink href="/capability-statements">View Capability Statements</PrimaryLink>
                  <SecondaryLink href="/contact?request=briefing">Schedule a Capability Briefing</SecondaryLink>
                </div>
              </div>

              <aside className="fade-up border border-white/10 bg-[#191917]/95 p-6 shadow-2xl sm:p-7" aria-label="JRWorks service model">
                <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8AE2D]">Integrated agency delivery</p>
                <p className="mt-4 text-xl font-semibold leading-snug text-white">One accountable partner across communications, creative, digital media, accessibility, research, and delivery.</p>
                <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10">
                  {[
                    ["Account", "Direction"],
                    ["Strategy", "and research"],
                    ["Content", "and creative"],
                    ["Digital", "media and delivery"],
                  ].map(([title, detail]) => (
                    <div key={title} className="bg-[#191917] p-4">
                      <p className="font-['Montserrat'] text-xs font-bold uppercase tracking-[0.12em] text-white">{title}</p>
                      <p className="mt-1 text-xs text-white/45">{detail}</p>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <CredentialsStrip />

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading
              eyebrow="Capabilities"
              title="A full-service agency built for public-facing work."
              description="JRWorks organizes its work around the outcomes public and mission-led organizations need to deliver, not generic commercial pain points."
            />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {capabilityStatements.map((capability, index) => {
                const Icon = iconMap[capability.icon];
                return (
                  <a key={capability.id} href={capability.documentUrl} target="_blank" rel="noreferrer" className="service-card fade-up group min-h-[19rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]" style={{ transitionDelay: `${index * 45}ms` }}>
                    <div className="flex items-start justify-between gap-4">
                      <Icon size={25} strokeWidth={1.6} className="text-[#E8AE2D]" aria-hidden="true" />
                      <span className="font-['Montserrat'] text-xs font-bold tracking-[0.12em] text-[#111111]/35">{capability.number}</span>
                    </div>
                    <h3 className="mt-8 font-['Montserrat'] text-xl font-black tracking-tight text-[#111111]">{capability.title}</h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#635F58]">{capability.description}</p>
                    <span className="mt-6 inline-flex items-center gap-2 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] transition-colors group-hover:text-[#C88715]">Open PDF capability statement <ArrowRight size={14} aria-hidden="true" /></span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container">
            <SectionHeading
              eyebrow="Who we serve"
              title="Fluency across public purpose, place, and people."
              description="We tailor the work to the audience, program, procurement path, and delivery environment in front of you."
            />
            <div className="grid border border-[#E8E5DE] md:grid-cols-2 lg:grid-cols-3">
              {audiences.map((audience, index) => {
                const Icon = audienceIcons[audience.icon];
                const destination = audience.id === "higher-education" ? "/higher-education-programs" : audience.id === "destination" ? "/destination-place-marketing" : "/who-we-serve";
                return (
                  <Link key={audience.id} href={destination} className={`fade-up group p-7 transition-colors hover:bg-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] ${index < 3 ? "border-b border-[#E8E5DE]" : ""} ${index % 3 !== 2 ? "lg:border-r lg:border-[#E8E5DE]" : ""} ${index % 2 !== 1 ? "md:border-r md:border-[#E8E5DE] lg:border-r" : ""}`} style={{ transitionDelay: `${index * 45}ms` }}>
                    <div className="flex items-start justify-between"><Icon size={23} strokeWidth={1.5} className="text-[#E8AE2D]" aria-hidden="true" /><span className="font-['Montserrat'] text-xs font-bold tracking-[0.12em] text-[#111111]/30">{audience.number}</span></div>
                    <h3 className="mt-8 font-['Montserrat'] text-lg font-black tracking-tight text-[#111111]">{audience.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#635F58]">{audience.description}</p>
                    <span className="mt-5 inline-flex items-center gap-2 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.1em] text-[#111111] group-hover:text-[#C88715]">Learn more <ArrowRight size={14} aria-hidden="true" /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-[#111111] py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr]">
              <div>
                <p className="eyebrow-rule mb-5">Selected experience</p>
                <h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white sm:text-4xl">Relevant experience, presented responsibly.</h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/60">We describe scope, delivery, and relevance with care. Public case-study detail is limited to information that can be accurately represented and released.</p>
                <Link href="/past-performance" className="btn-ghost mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Review selected experience <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <div className="grid gap-3">
                {selectedExperience.map((experience) => (
                  <article key={experience.id} className="border border-white/10 bg-white/[0.035] p-6 transition-colors hover:bg-white/[0.06]">
                    <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8AE2D]">{experience.category}</p>
                    <h3 className="mt-3 font-['Montserrat'] text-xl font-black tracking-tight text-white">{experience.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/55">{experience.solution}</p>
                    <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/40"><span className="font-semibold text-white/60">Verification:</span> {experience.verification}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <div className="grid items-start gap-10 border border-[#E8E5DE] bg-white p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
              <div>
                <p className="eyebrow-rule mb-5">Contracting and credentials</p>
                <h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Ready for a clear procurement conversation.</h2>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#57534E]">JRWorks provides an integrated in-house agency structure across account direction, strategy, content and creative, and digital media. This model supports seamless execution and a single accountable partner.</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  <span className="credential-chip !text-[#8D5A0B]">SBA HUBZone Certified</span>
                  <span className="credential-chip !text-[#8D5A0B]">CMBL Registered</span>
                  <span className="credential-chip !text-[#8D5A0B]">UEI {credentials.uei}</span>
                  <span className="credential-chip !text-[#8D5A0B]">CAGE {credentials.cage}</span>
                </div>
              </div>
              <div className="border-l-0 border-[#E8E5DE] pt-1 lg:border-l lg:pl-10">
                <dl className="space-y-5">
                  <div><dt className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/40">Legal Name</dt><dd className="mt-1 text-sm font-semibold text-[#111111]">{credentials.legalName}</dd></div>
                  <div><dt className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/40">Primary NAICS</dt><dd className="mt-1 text-sm font-semibold text-[#111111]">{credentials.primaryNaics}</dd></div>
                  <div><dt className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/40">Primary Contact</dt><dd className="mt-1 text-sm font-semibold text-[#111111]">Jeremy Wells, Account Director</dd></div>
                </dl>
                <Link href="/contracting" className="btn-gold mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">View contracting profile <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] pb-20 sm:pb-24">
          <div className="container">
            <div className="border-l-4 border-[#E8AE2D] bg-[#111111] px-7 py-10 sm:px-10 sm:py-12 lg:flex lg:items-end lg:justify-between lg:gap-12">
              <div className="max-w-3xl"><p className="section-label mb-4">Start the right conversation</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white sm:text-4xl">Choose the path that fits your need.</h2><p className="mt-4 text-base leading-relaxed text-white/60">Capabilities statement, capability briefing, accessibility review, project discussion, or a teaming opportunity.</p></div>
              <Link href="/contact" className="btn-gold mt-7 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:mt-0">Contact JRWorks <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
