import { ArrowRight, Building2, Compass, GraduationCap, HeartHandshake, Landmark, Network } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { audiences } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";

const iconMap = { Landmark, GraduationCap, Compass, HeartHandshake, Network, Building2 };

export default function WhoWeServe() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Who We Serve | Public Agencies, Higher Education, Destinations, and Programs | JRWorks"
        description="JRWorks supports public agencies, higher education, destination organizations, community programs, government primes, and public-facing services with communications and digital delivery."
        canonical="/who-we-serve"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Who We Serve"
          title={<>Public purpose, place, and people <span className="text-gold-gradient">at the center of delivery.</span></>}
          description="JRWorks works with organizations that need communication, digital access, engagement, and program delivery to hold up under public scrutiny and real-world use."
        >
          <PrimaryLink href="/contact?request=briefing">Schedule a Capability Briefing</PrimaryLink>
          <SecondaryLink href="/past-performance">Review Selected Experience</SecondaryLink>
        </PageHero>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="Audience fluency" title="We start with the people, program, and delivery context." description="Our work is shaped by the audience you need to reach, the public information you need to make accessible, and the operating environment you need to support." />
            <div className="grid gap-5 lg:grid-cols-2">
              {audiences.map((audience, index) => {
                const Icon = iconMap[audience.icon];
                const href = audience.id === "public-agencies" ? "/public-agencies" : audience.id === "higher-education" ? "/higher-education" : audience.id === "teaming" ? "/government-teaming" : audience.id === "destination" ? "/destination-place-marketing" : "/contact?request=briefing";
                return (
                  <article key={audience.id} className="fade-up border border-[#E5E0D7] bg-white p-7 sm:p-8" style={{ transitionDelay: `${index * 50}ms` }}>
                    <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E8AE2D]/35 bg-[#FFF8E7]"><Icon size={22} strokeWidth={1.6} className="text-[#C88715]" aria-hidden="true" /></div>
                      <div>
                        <div className="flex items-start justify-between gap-4"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.18em] text-[#C88715]">Audience {audience.number}</p><span className="font-['Montserrat'] text-xs font-bold tracking-[0.1em] text-[#111111]/25">{audience.number}</span></div>
                        <h2 className="mt-3 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{audience.title}</h2>
                        <p className="mt-4 text-sm leading-relaxed text-[#635F58]">{audience.description}</p>
                        <div className="mt-6 border-l-2 border-[#E8AE2D] pl-4"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/40">The question we answer</p><p className="mt-2 text-sm font-medium leading-relaxed text-[#3D3934]">{audience.question}</p></div>
                        <Link href={href} className="mt-6 inline-flex items-center gap-2 rounded-sm font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.1em] text-[#111111] transition-colors hover:text-[#C88715] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Explore the path <ArrowRight size={14} aria-hidden="true" /></Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
              <div><p className="eyebrow-rule mb-5">How we engage</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Flexible enough for a defined workstream. Complete enough for an integrated program.</h2></div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Defined workstream", "A focused communications, web, accessibility, research, training, or campaign scope."],
                  ["Integrated program", "Connected strategy, content, digital delivery, media, and performance reporting."],
                  ["Teaming support", "A specialist agency workstream within a prime contractor or technical partner delivery model."],
                  ["Public-facing improvement", "A practical engagement for an accessible website, public information, visitor experience, or program communication need."],
                ].map(([title, description]) => <div key={title} className="border border-[#E5E0D7] bg-[#F7F5F0] p-6"><h3 className="font-['Montserrat'] text-base font-black text-[#111111]">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#635F58]">{description}</p></div>)}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
