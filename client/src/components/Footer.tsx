import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "wouter";

const capabilityLinks = [
  { href: "/capability-statements/communications", label: "Strategic Communications" },
  { href: "/capability-statements/digital-modernization", label: "Web and Digital Modernization" },
  { href: "/capability-statements/accessibility", label: "Digital Accessibility" },
  { href: "/capability-statements/research", label: "Research and Performance Insights" },
  { href: "/capability-statements/engagement", label: "Program Engagement and Training" },
];

const companyLinks = [
  { href: "/who-we-serve", label: "Who We Serve" },
  { href: "/public-agencies", label: "For Public Agencies" },
  { href: "/higher-education", label: "For Higher Education" },
  { href: "/government-teaming", label: "For Government Teaming" },
  { href: "/past-performance", label: "Past Performance" },
  { href: "/contracting", label: "Contracting and Credentials" },
  { href: "/destination-place-marketing", label: "Destination and Place Marketing" },
  { href: "/commodities", label: "Global Trade and Commodities" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#10100F]">
      <section className="border-b border-white/10 bg-[#E8AE2D]" aria-labelledby="footer-cta-title">
        <div className="container flex flex-col items-start justify-between gap-7 py-12 lg:flex-row lg:items-center lg:py-14">
          <div className="max-w-2xl">
            <p className="mb-3 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111]/65">Work with JRWorks</p>
            <h2 id="footer-cta-title" className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">
              Bring clarity and capability to the work that matters.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#111111]/75 sm:text-base">
              Tell us about your procurement, program, accessibility, communications, or digital modernization need. We respond within one business day.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/capability-statements" className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111111] px-6 py-4 font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-white transition-transform duration-150 hover:bg-[#242321] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8AE2D]">
              View Capability Statements <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/contact?request=briefing" className="inline-flex items-center justify-center rounded-sm border border-[#111111]/60 px-6 py-4 font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-[#111111] transition-colors hover:bg-[#111111]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8AE2D]">
              Schedule a Briefing
            </Link>
          </div>
        </div>
      </section>

      <div className="container py-14 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="mb-5 inline-flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
              <img src="/assets/jrworks-logo_56c8c8cb.png" alt="JRWorks Technical Solutions" className="h-11 w-11 object-contain" />
              <span>
                <span className="block font-['Montserrat'] text-sm font-bold tracking-wide text-white">JRWorks</span>
                <span className="mt-1 block font-['Montserrat'] text-[9px] font-semibold uppercase tracking-[0.17em] text-[#E8AE2D]">Technical Solutions</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/55">
              Integrated communications, digital access, and program delivery support for public-purpose organizations.
            </p>
            <p className="mt-5 font-['Montserrat'] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.11em] text-[#E8AE2D]">
              SBA HUBZone Certified<br />CMBL Registered
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8AE2D]">Capabilities</h3>
            <ul className="space-y-3">
              {capabilityLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="rounded-sm text-sm text-white/55 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8AE2D]">Agency</h3>
            <ul className="space-y-3">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="rounded-sm text-sm text-white/55 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8AE2D]">Contact</h3>
            <address className="not-italic">
              <a href="mailto:jwells@jrworksts.com" className="mb-3 flex items-start gap-2 rounded-sm text-sm text-white/55 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
                <Mail size={15} className="mt-0.5 shrink-0 text-[#E8AE2D]" aria-hidden="true" /> jwells@jrworksts.com
              </a>
              <a href="tel:+17573038058" className="mb-3 flex items-start gap-2 rounded-sm text-sm text-white/55 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">
                <Phone size={15} className="mt-0.5 shrink-0 text-[#E8AE2D]" aria-hidden="true" /> 757-303-8058
              </a>
              <p className="flex items-start gap-2 text-sm leading-relaxed text-white/55">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#E8AE2D]" aria-hidden="true" />
                319 N Mesquite St Unit 4<br />Corpus Christi, TX 78401
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row">
          <p>© {year} JRWorks Technical Solutions LLC. All rights reserved.</p>
          <p>Texas based. Serving public-purpose organizations nationwide.</p>
        </div>
      </div>
    </footer>
  );
}
