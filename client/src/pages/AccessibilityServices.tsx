import { Accessibility, ArrowRight, Check, FileCheck2, FileSearch, Keyboard, MonitorCheck, ScanSearch } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { useFadeUp } from "@/hooks/useFadeUp";

const reviewAreas = [
  [MonitorCheck, "Web and digital experience", "Accessibility-focused reviews for public webpages, navigation, forms, content structure, contrast, and interactive elements."],
  [FileSearch, "PDFs and digital documents", "Document remediation, tagging, logical reading order, headings, tables, alternative text, and navigable link checks."],
  [Accessibility, "Accessible design and content workflows", "WCAG-aware design practices and content processes that make accessibility easier to sustain after the initial project."],
  [Keyboard, "Testing and support", "Keyboard-focused checks, accessible interaction reviews, and scope-based recommendations that help teams prioritize risk and next steps."],
];

export default function AccessibilityServices() {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Digital Accessibility and Document Remediation | JRWorks Technical Solutions"
        description="JRWorks provides website and PDF accessibility reviews, document remediation, Section 508 support, WCAG-aware design, and accessible content workflow support."
        canonical="/accessibility"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Digital Accessibility"
          title={<>Make public information <span className="text-gold-gradient">easier to access.</span></>}
          description="JRWorks helps organizations review and improve websites, PDFs, digital documents, and content workflows with practical accessibility support that fits the real needs of a public-facing program."
        >
          <PrimaryLink href="/contact?request=accessibility">Request an Accessibility Review</PrimaryLink>
          <SecondaryLink href="/capabilities#accessibility">View Capability Details</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-10"><div className="container grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[
          ["Website reviews", "Public-facing pages and user journeys"],
          ["PDF remediation", "Tagged, navigable, accessible documents"],
          ["Section 508 support", "Scope-based guidance and delivery help"],
          ["WCAG-aware design", "Inclusive design and content practices"],
        ].map(([title, detail]) => <div key={title} className="border-l border-white/10 pl-5 first:border-l-0 first:pl-0"><p className="font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-[#E8AE2D]">{title}</p><p className="mt-2 text-sm leading-relaxed text-white/55">{detail}</p></div>)}</div></section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24"><div className="container"><SectionHeading eyebrow="Accessibility workstreams" title="Review, remediate, and build better habits into delivery." description="Accessibility is both a service offer and a design principle. We describe our work accurately based on the agreed scope and do not claim universal compliance without documented testing and review." />
          <div className="grid gap-5 md:grid-cols-2">{reviewAreas.map(([Icon, title, description], index) => { const CardIcon = Icon as typeof MonitorCheck; return <article key={title as string} className="fade-up border border-[#E5E0D7] bg-white p-7 sm:p-8" style={{ transitionDelay: `${index * 50}ms` }}><CardIcon size={26} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" /><h2 className="mt-7 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{title as string}</h2><p className="mt-4 text-sm leading-relaxed text-[#635F58]">{description as string}</p></article>})}</div>
        </div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]"><div><p className="eyebrow-rule mb-5">How a review works</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Start with the material people need to use.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">Share the public webpages, PDFs, scanned documents, forms, or content workflow you want to evaluate. We will discuss the audience, use case, known concerns, desired timing, and the appropriate review scope.</p></div><ol className="grid gap-3 sm:grid-cols-2">{[
          ["01", "Define the review scope", "Identify the documents, pages, user journeys, and standards relevant to the engagement."],
          ["02", "Assess access barriers", "Review structure, interaction, content, and document features against the agreed scope."],
          ["03", "Prioritize the work", "Separate high-impact fixes, remediation needs, and workflow improvements into an actionable path."],
          ["04", "Support delivery", "Provide remediation, accessible redesign, document tagging, content guidance, or implementation support as scoped."],
        ].map(([number, title, description]) => <li key={number} className="list-none border border-[#E5E0D7] bg-[#F7F5F0] p-6"><p className="font-['Montserrat'] text-xs font-black tracking-[0.12em] text-[#C88715]">{number}</p><h3 className="mt-5 font-['Montserrat'] text-base font-black text-[#111111]">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#635F58]">{description}</p></li>)}</ol></div></div></section>

        <section className="bg-[#111111] py-20 sm:py-24"><div className="container"><div className="grid gap-8 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-11"><div><p className="eyebrow-rule mb-4">Begin the conversation</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">Bring the public website, document, or workflow you need to improve.</h2><p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60">Request a review and include the URL, document type, audience, known concern, and timing. We will respond within one business day.</p></div><Link href="/contact?request=accessibility" className="btn-gold justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Request Accessibility Review <ArrowRight size={16} aria-hidden="true" /></Link></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
