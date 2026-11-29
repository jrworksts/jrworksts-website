import { Accessibility, ArrowRight, BarChart3, Check, FileCheck2, GraduationCap, Landmark, Megaphone, Network, PanelsTopLeft, UsersRound } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, PrimaryLink, SecondaryLink, SectionHeading } from "@/components/PublicPageSections";
import { buyerPages, type BuyerPage } from "@/data/buyerPages";
import { useFadeUp } from "@/hooks/useFadeUp";

const iconMap = { Landmark, PanelsTopLeft, Accessibility, Megaphone, BarChart3, GraduationCap, UsersRound, Network, FileCheck2 };

function BuyerLandingPage({ page }: { page: BuyerPage }) {
  const pageRef = useFadeUp();
  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title={page.seoTitle} description={page.seoDescription} canonical={page.path} ogType="website" />
      <Navigation />
      <main>
        <PageHero eyebrow={page.eyebrow} title={<>{page.title.split(".")[0]}. <span className="text-gold-gradient">{page.accent}</span></>} description={page.description}>
          <PrimaryLink href={page.primaryCta.href}>{page.primaryCta.label}</PrimaryLink>
          <SecondaryLink href={page.secondaryCta.href}>{page.secondaryCta.label}</SecondaryLink>
        </PageHero>

        <section className="border-b border-[#E8AE2D]/20 bg-[#151513] py-10">
          <div className="container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.outcomes.map((item) => (
              <div key={item.label} className="border-l border-white/10 pl-5 first:border-l-0 first:pl-0">
                <p className="font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-[#E8AE2D]">{item.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="Where JRWorks can help" title={page.focusTitle} description={page.focusDescription} />
            <div className="grid gap-5 md:grid-cols-2">
              {page.focusCards.map((card, index) => {
                const Icon = iconMap[card.icon];
                return (
                  <article key={card.title} className="fade-up border border-[#E5E0D7] bg-white p-7 sm:p-8" style={{ transitionDelay: `${index * 55}ms` }}>
                    <Icon size={27} strokeWidth={1.55} className="text-[#E8AE2D]" aria-hidden="true" />
                    <h2 className="mt-7 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{card.title}</h2>
                    <p className="mt-4 text-sm leading-relaxed text-[#635F58]">{card.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
              <div>
                <p className="eyebrow-rule mb-5">Delivery approach</p>
                <h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">{page.deliveryTitle}</h2>
                <p className="mt-5 text-base leading-relaxed text-[#635F58]">{page.deliveryDescription}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {page.deliverySteps.map((step) => (
                  <article key={step.number} className="border border-[#E5E0D7] bg-[#F7F5F0] p-6">
                    <p className="font-['Montserrat'] text-xs font-black tracking-[0.12em] text-[#C88715]">{step.number}</p>
                    <h3 className="mt-5 font-['Montserrat'] text-base font-black text-[#111111]">{step.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#635F58]">{step.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            <div>
              <p className="eyebrow-rule mb-5">Readiness and fit</p>
              <h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">{page.readinessTitle}</h2>
              <p className="mt-5 text-base leading-relaxed text-[#635F58]">{page.readinessDescription}</p>
            </div>
            <ul className="grid gap-3">
              {page.readinessItems.map((item) => (
                <li key={item} className="flex gap-3 border border-[#E5E0D7] bg-white p-5 text-sm leading-relaxed text-[#3D3934]">
                  <Check size={16} className="mt-0.5 shrink-0 text-[#C88715]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-[#111111] py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-8 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-11">
              <div>
                <p className="eyebrow-rule mb-4">Start the conversation</p>
                <h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white">{page.closingTitle}</h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60">{page.closingDescription}</p>
              </div>
              <Link href={page.primaryCta.href} className="btn-gold justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                {page.primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function PublicAgencies() {
  return <BuyerLandingPage page={buyerPages["public-agencies"]} />;
}

export function HigherEducation() {
  return <BuyerLandingPage page={buyerPages["higher-education"]} />;
}

export function GovernmentTeaming() {
  return <BuyerLandingPage page={buyerPages["government-teaming"]} />;
}
