import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { credentials } from "@/data/publicAgency";

type PageHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children?: React.ReactNode;
};

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#111111] pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-35" />
      <div className="pointer-events-none absolute -right-24 top-14 h-80 w-80 rounded-full border border-[#E8AE2D]/15" />
      <div className="pointer-events-none absolute -right-4 top-32 h-56 w-56 rounded-full border border-[#E8AE2D]/10" />
      <div className="container relative">
        <div className="max-w-4xl">
          <p className="eyebrow-rule mb-6">{eyebrow}</p>
          <h1 className="font-['Montserrat'] text-4xl font-black leading-[0.98] tracking-tight text-white sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/65 sm:text-xl">{description}</p>
          {children && <div className="mt-9 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export function CredentialsStrip() {
  return (
    <section id="credentials" className="border-b border-[#E5E0D7]" aria-label="JRWorks credentials">
      <div className="bg-[#161614] py-7 sm:py-8">
        <div className="container">
          <div>
            <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8AE2D]">Credentials at a glance</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["SBA HUBZone", "Certified"],
                ["CMBL", "Registered"],
                ["UEI", credentials.uei],
                ["CAGE", credentials.cage],
              ].map(([label, value]) => (
                <div key={label} className="border border-white/10 bg-white/[0.035] px-3 py-3">
                  <p className="font-['Montserrat'] text-[9px] font-bold uppercase tracking-[0.14em] text-[#E8AE2D]">{label}</p>
                  <p className="mt-1 font-['Montserrat'] text-xs font-black text-white">{value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 font-['Montserrat'] text-[9px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-white/50 sm:text-[10px]">NAICS: {credentials.naics.join(", ")}</p>
          </div>
        </div>
      </div>
      <div className="bg-white py-8 sm:py-10">
        <div className="container">
          <div>
            <div className="grid grid-cols-[0.9fr_1.7fr_0.9fr] items-center gap-3 sm:gap-5" aria-label="Certification and credential logos">
              <img src="/assets/certification-mark_ead4d41f.png" alt="Certification mark supplied by JRWorks" className="h-28 max-w-full justify-self-center object-contain sm:h-32 lg:h-36" />
              <img src="/assets/awarded-vendor-logo_eb518a2a.png" alt="Awarded vendor logo supplied by JRWorks" className="h-28 max-w-full justify-self-center object-contain sm:h-32 lg:h-36" />
              <img src="/assets/HUBZoneCertified_a8efe1de.png" alt="SBA HUBZone Certified" className="h-28 max-w-full justify-self-center object-contain sm:h-32 lg:h-36" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, align = "left" }: { eyebrow: string; title: string; description?: string; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "mx-auto mb-12 max-w-3xl text-center" : "mb-12 max-w-3xl"}>
      <p className={align === "center" ? "section-label mb-4" : "eyebrow-rule mb-4"}>{eyebrow}</p>
      <h2 className="font-['Montserrat'] text-3xl font-black leading-tight tracking-tight text-[#111111] sm:text-4xl">{title}</h2>
      {description && <p className="mt-5 text-base leading-relaxed text-[#57534E] sm:text-lg">{description}</p>}
    </div>
  );
}

export function DarkSectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mb-12 max-w-3xl">
      <p className="eyebrow-rule mb-4">{eyebrow}</p>
      <h2 className="font-['Montserrat'] text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">{title}</h2>
      {description && <p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">{description}</p>}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]">
      {children} <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
      {children} <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
