import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";

export const primaryNavigation = [
  { href: "/capabilities", label: "Capabilities" },
  { href: "/who-we-serve", label: "Who We Serve" },
  { href: "/past-performance", label: "Past Performance" },
  { href: "/contracting", label: "Contracting" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About JRWorks" },
  { href: "/contact", label: "Contact" },
];

export function isActive(location: string, href: string) {
  const pathname = location.split(/[?#]/, 1)[0];
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navigation() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-200 ${
          scrolled ? "border-b border-white/10 bg-[#10100F]/95 backdrop-blur-xl" : "bg-[#10100F]/90"
        }`}
      >
        <div className="container">
          <nav className="flex h-[4.75rem] items-center justify-between gap-5 lg:h-[5.5rem]" aria-label="Primary navigation">
            <Link href="/" aria-label="JRWorks Technical Solutions home" className="group flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]">
              <img
                src="/assets/jrworks-logo_56c8c8cb.png"
                alt="JRWorks Technical Solutions"
                className="h-10 w-10 object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="hidden 2xl:block">
                <span className="block font-['Montserrat'] text-sm font-bold leading-none tracking-wide text-white">JRWorks</span>
                <span className="mt-1 block font-['Montserrat'] text-[9px] font-semibold uppercase tracking-[0.18em] text-[#E8AE2D]">Technical Solutions</span>
              </span>
            </Link>

            <div className="hidden min-w-0 flex-1 items-center justify-end gap-3 xl:gap-4 lg:flex">
              {primaryNavigation.map((link) => {
                const active = isActive(location, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative whitespace-nowrap rounded-sm py-2 font-['Montserrat'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] ${
                      active ? "text-[#E8AE2D]" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {link.label}
                    <span className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#E8AE2D] transition-transform duration-200 ${active ? "scale-x-100" : "scale-x-0"}`} />
                  </Link>
                );
              })}
              <Link href="/capability-statements" className="btn-gold shrink-0 !px-4 !py-3 !text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]">
                Capability Statements
              </Link>
            </div>

            <button
              type="button"
              className="rounded-sm p-2 text-white transition-colors hover:text-[#E8AE2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </nav>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="mobile-navigation"
        className={`fixed right-0 top-0 z-50 flex h-dvh w-[22rem] max-w-[88vw] flex-col border-l border-white/10 bg-[#111111] shadow-2xl transition-transform duration-200 lg:hidden ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="flex h-[4.75rem] items-center justify-between border-b border-white/10 px-6">
          <span className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8AE2D]">Navigate JRWorks</span>
          <button type="button" onClick={() => setMobileOpen(false)} className="rounded-sm p-2 text-white/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]" aria-label="Close navigation menu">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto px-6 py-5" aria-label="Mobile navigation">
          {primaryNavigation.map((link) => {
            const active = isActive(location, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between border-b border-white/10 py-4 font-['Montserrat'] text-sm font-semibold tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] ${active ? "text-[#E8AE2D]" : "text-white/75 hover:text-white"}`}
              >
                {link.label}
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#E8AE2D]" : "bg-white/20"}`} />
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-6">
          <Link href="/capability-statements" className="btn-gold w-full justify-center !py-4 !text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]">
            View Capability Statements
          </Link>
        </div>
      </aside>
    </>
  );
}
