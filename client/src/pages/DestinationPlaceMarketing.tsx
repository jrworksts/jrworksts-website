import { ArrowRight, Check, Compass, FileText, MapPinned, Megaphone, PanelsTopLeft, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { useFadeUp } from "@/hooks/useFadeUp";

const pillars = [
  [Compass, "Destination experience review", "Evaluate visitor information, digital journeys, public-facing touchpoints, content clarity, and the moments that shape a visitor or resident’s experience."],
  [PanelsTopLeft, "Public-facing websites and visitor information UX", "Design and improve websites, content architecture, maps, service information, and digital paths that help people find, understand, and use what a destination offers."],
  [Megaphone, "Content, media, and stakeholder communication", "Create a connected approach to destination messaging, digital visibility, public information, campaign assets, and partner communication."],
  [MapPinned, "Accessibility and reporting", "Build accessibility-aware content experiences and reporting structures that help teams understand what information people use and where improvements are needed."],
];

export default function DestinationPlaceMarketing() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="Destination and Place Marketing | Visitor Experience and Public Websites | JRWorks" description="JRWorks helps destination organizations and place-based groups improve visitor information, digital experience, public-facing websites, content, stakeholder communication, accessibility, and reporting." canonical="/destination-place-marketing" ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow="Destination and Place Marketing" title={<>Make every public-facing touchpoint <span className="text-gold-gradient">more useful.</span></>} description="JRWorks helps destination organizations, visitor-serving programs, and place-based groups improve the digital experience, public information, content, accessibility, and communication that shape how people understand a place.">
          <PrimaryLink href="/contact?request=project">Discuss a Destination Project</PrimaryLink>
          <SecondaryLink href="/contact?request=briefing">Schedule Capability Briefing</SecondaryLink>
        </PageHero>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><SectionHeading eyebrow="Place-based experience" title="Bring visitor information, digital access, and public communication into one coherent experience." description="Places are experienced through information, people, services, wayfinding, websites, content, and the trust visitors have that they can find what they need. We help connect those experiences." />
          <div className="grid gap-5 md:grid-cols-2">{pillars.map(([Icon, title, description], index) => { const CardIcon = Icon as typeof Compass; return <article key={title as string} className="fade-up border border-[#E5E0D7] bg-white p-7 sm:p-8" style={{ transitionDelay: `${index * 55}ms` }}><CardIcon size={27} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><h2 className="mt-7 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{title as string}</h2><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description as string}</p></article>})}</div>
        </div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]"><div><p className="eyebrow-rule mb-5">What we help improve</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">A public or visitor experience that is clear, accessible, and connected.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">Engagements can start with a focused review, a public-facing website, an information architecture challenge, a campaign need, or a broader destination experience opportunity.</p></div><ul className="grid gap-3 sm:grid-cols-2">{[
          "Visitor, resident, and stakeholder information journeys",
          "Destination websites and public-facing digital content",
          "Content, campaign, and media delivery",
          "Digital visibility and reputation systems",
          "Accessibility-aware website and document experiences",
          "Performance reporting and practical improvement priorities",
        ].map((item) => <li key={item} className="flex gap-3 border border-[#E5E0D7] bg-[#F7F5F0] p-5 text-sm leading-relaxed text-[#3D3934]"><Check size={16} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />{item}</li>)}</ul></div></div></section>

        <section className="bg-[#111111] py-20 sm:py-24"><div className="container"><div className="grid gap-8 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-11"><div><p className="eyebrow-rule mb-4">Plan the experience</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">Let’s discuss the place, audience, and public-facing outcome.</h2><p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60">Tell us what visitors, residents, partners, or program participants need to understand or do, and where the digital experience needs to improve.</p></div><Link href="/contact?request=project" className="btn-gold justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Discuss a Destination Project <ArrowRight size={16} aria-hidden="true" /></Link></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
