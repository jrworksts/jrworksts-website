/*
 * Solutions Page JRWorksTS
 * Hero: dark. All body content sections: white / light-gray.
 * Organized by problem, not by service category.
 */

import { useEffect } from "react";
import { useFadeUp } from "@/hooks/useFadeUp";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { ArrowRight, CheckCircle } from "lucide-react";

const problemBlocks = [
  {
    num: "01",
    id: "workflow-design",
    problem: "Our Team Is Drowning In Manual Work",
    solutions: [
      "Workflow Design",
      "AI Automation",
      "SOP Development",
      "Team Productivity Systems",
      "Operational Audits",
      "KPI Development",
    ],
    outcomes: [
      "Save Time",
      "Reduce Labor",
      "Scale Operations",
    ],
    outcomeDetail: "Hours reclaimed from manual tasks every week. Clear accountability across departments. Scalable processes ready for growth.",
    caseStudy: "Reduced operational overhead by 40% for a growing professional services firm through workflow redesign and SOP implementation.",
  },
  {
    num: "02",
    id: "strategic-consulting",
    problem: "We Have No Clear Technology Strategy",
    solutions: [
      "Business Strategy and Technology Planning",
      "Digital Transformation Roadmaps",
      "Revenue Growth Planning",
      "Startup Advisory",
      "Organizational Scaling",
      "Nonprofit Systems Consulting",
    ],
    outcomes: [
      "Clear Strategic Direction",
      "Reduced Decision Risk",
      "Faster Execution",
    ],
    outcomeDetail: "A technology roadmap aligned to your goals. Confident, data-backed decisions. Execution plans with measurable milestones.",
    caseStudy: "Guided a nonprofit through a complete digital transformation, reducing administrative costs by 35% and doubling program capacity.",
  },
  {
    num: "03",
    id: "ai-automation",
    problem: "We're Losing Leads and Missing Opportunities",
    solutions: [
      "AI-Powered Customer Service and Receptionists",
      "Workflow and CRM Automation",
      "Sales and Email Automation",
      "Internal AI Knowledge Bases",
      "Custom GPT and AI Assistants",
      "AI Implementation Strategy",
    ],
    outcomes: [
      "Faster Lead Response",
      "Higher Conversion",
      "Consistent Communication",
    ],
    outcomeDetail: "Leads captured around the clock. Automated follow-up that never drops the ball. Competitive advantage through AI adoption.",
    caseStudy: "Deployed an AI receptionist for a regional HVAC company that reduced missed calls by 80% and recovered approximately $8,000/month in missed opportunities.",
  },
  {
    num: "04",
    id: "custom-apps",
    problem: "Our Software Doesn't Fit How We Work",
    solutions: [
      "Web Applications and Internal Business Tools",
      "Client Portals and Membership Systems",
      "Learning Management Systems",
      "Mobile Applications",
      "API Integrations and Database Development",
      "SaaS Product Development",
    ],
    outcomes: [
      "Apps Built for Your Workflow",
      "Seamless Integration",
      "Reduced Manual Work",
    ],
    outcomeDetail: "Software that fits your exact process. Seamless integration with existing systems. Scalable architecture that grows with you.",
    caseStudy: "Built a custom community development platform connecting stakeholders across multiple Texas organizations, increasing engagement by 3x.",
  },
  {
    num: "05",
    id: "growth-systems",
    problem: "We Need More Customers",
    solutions: [
      "Customer Acquisition and Lead Generation Systems",
      "Sales Funnels and CRM Implementation",
      "Reputation Management and Review Generation",
      "Analytics and Attribution",
      "Customer Retention Systems",
      "Content Strategy, Video Production, and Distribution",
      "Multi-Channel Advertising Strategy and Media Planning",
      "Paid Media Management (Google Ads, Meta, LinkedIn, Programmatic)",
      "Enrollment Marketing and Campaign Development",
      "Brand Strategy and Creative Campaign Execution",
    ],
    outcomes: [
      "Predictable Revenue Growth",
      "Higher Customer Lifetime Value",
      "Automated Nurture",
    ],
    outcomeDetail: "Predictable, scalable revenue. Clear attribution for every marketing dollar. Automated sequences that convert leads into clients.",
    caseStudy: "Developed and executed a multi-channel digital advertising strategy for a professional services organization, generating 3x more qualified leads within 90 days through targeted Google, Meta, and LinkedIn campaigns.",
  },
  {
    num: "06",
    id: "website-development",
    problem: "Our Website Doesn't Represent Us or Generate Leads",
    solutions: [
      "Professional Business Website Design and Development",
      "Landing Pages and Conversion-Focused Layouts",
      "E-Commerce and Online Booking Integration",
      "SEO-Ready Structure and Performance Optimization",
      "Content Management System Setup",
      "Ongoing Maintenance and Updates",
    ],
    outcomes: [
      "Builds Trust",
      "Drives Inquiries",
      "Works on Every Device",
    ],
    outcomeDetail: "A website that builds credibility and converts visitors into clients. Mobile-first design. Faster load times and better search visibility.",
    caseStudy: "Redesigned a professional services firm's website, resulting in a 55% increase in contact form submissions within the first 30 days.",
  },
];

export default function Solutions() {
  const pageRef = useFadeUp();

  // Scroll to anchor section when navigating from footer links (e.g. /solutions#workflow-design)
  // Works both on initial load AND when already on the Solutions page (hashchange event)
  useEffect(() => {
    const scrollToHash = (hash: string) => {
      if (!hash) return;
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 80);
    };

    // Scroll on mount if hash is already present
    scrollToHash(window.location.hash);

    // Also handle clicks that change the hash while already on this page
    const onHashChange = () => scrollToHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#111111]">
      <SEO
                title="Our Solutions | Strategic Consulting, AI Automation & Growth Systems"
        description="We solve the six most common business problems: manual workflows, unclear strategy, missed leads, software gaps, weak websites, and stalled growth. Explore our six core service areas."
        canonical="/solutions"
        ogType="website"
      />
      <Navigation />

      {/* Hero (stays dark) */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-[#111111]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/80 to-[#111111]" />
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <div className="section-label mb-5">What We Do</div>
            <h1
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-4xl lg:text-6xl font-black tracking-tight text-white mb-6"
            >
              Solutions Built
              <br />
              <span className="text-[#E8AE2D]">Around Outcomes</span>
            </h1>
            <p className="text-white/55 text-xl leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
              Every bottleneck has a root cause. Every section below starts with a real problem limiting business growth, then shows exactly how we remove it and what outcomes to expect.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Blocks */}
      {problemBlocks.map((block, idx) => (
        <section
          key={block.num}
          id={block.id}
          className={`py-20 fade-section ${idx % 2 === 1 ? "bg-[#F8F8F8]" : "bg-white"}`}
        >
          <div className="container">
            <div className="grid lg:grid-cols-2 gap-14 items-start">

              {/* Left: Problem + Outcomes */}
              <div className={`fade-up ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="section-label mb-3">{block.num}</div>

                <p
                  className="text-[#999999] text-xs font-bold tracking-[0.15em] uppercase mb-2"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  The Problem
                </p>
                <h2
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                  className="text-2xl lg:text-3xl font-black tracking-tight text-[#111111] mb-6 leading-snug"
                >
                  {block.problem}
                </h2>

                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px flex-1 bg-[#E8AE2D]/30" />
                  <ArrowRight size={16} className="text-[#E8AE2D] shrink-0" />
                  <div className="h-px flex-1 bg-[#E8AE2D]/30" />
                </div>

                <p
                  className="text-[#999999] text-xs font-bold tracking-[0.15em] uppercase mb-3"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Outcomes
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {block.outcomes.map((o) => (
                    <span
                      key={o}
                      className="inline-block bg-[#E8AE2D]/10 text-[#C49020] text-xs font-bold px-3 py-1.5 rounded-full"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      {o}
                    </span>
                  ))}
                </div>
                <p className="text-[#555555] text-sm leading-relaxed mb-6" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {block.outcomeDetail}
                </p>

                <div className="bg-[#FFF8E7] border border-[#E8AE2D]/25 rounded-lg p-5">
                  <p
                    className="text-[#E8AE2D] text-xs font-bold tracking-[0.15em] uppercase mb-2"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    Case Study
                  </p>
                  <p className="text-[#555555] text-sm leading-relaxed italic" style={{ fontFamily: "'Inter', sans-serif" }}>
                    "{block.caseStudy}"
                  </p>
                </div>
              </div>

              {/* Right: Solutions Offered */}
              <div className={`fade-up ${idx % 2 === 1 ? "lg:order-1" : ""}`} style={{ transitionDelay: "100ms" }}>
                <p
                  className="text-[#999999] text-xs font-bold tracking-[0.15em] uppercase mb-4"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Solutions We Deploy
                </p>
                <div className="grid grid-cols-1 gap-2 mb-8">
                  {block.solutions.map((s) => (
                    <div key={s} className="flex items-center gap-3 bg-white border border-[#E8E8E8] rounded-lg px-4 py-3">
                      <CheckCircle size={14} className="text-[#E8AE2D] shrink-0" />
                      <span className="text-[#444444] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>{s}</span>
                    </div>
                  ))}
                </div>

                <a href="https://api.leadconnectorhq.com/widget/bookings/jts-discovery-call" target="_blank" rel="noopener noreferrer">
                  <button className="btn-gold text-xs">
                    Discuss This Problem
                    <ArrowRight size={14} />
                  </button>
                </a>
              </div>

            </div>
          </div>
        </section>
      ))}

      {/* Fractional Innovation Department */}
      <section className="py-24 bg-[#111111] fade-section">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div className="fade-up">
              <div className="section-label mb-4">Flagship Offer</div>
              <h2
                style={{ fontFamily: "'Montserrat', sans-serif" }}
                className="text-3xl lg:text-4xl font-black tracking-tight text-white mb-4"
              >
                Your Outsourced
                <br />
                <span className="text-[#E8AE2D]">Innovation Department</span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Many organizations need a CTO, AI Strategist, Automation Specialist, Systems Architect, and Software Advisor, but can't justify full-time hires.
              </p>
              <p className="text-white/60 text-lg leading-relaxed mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                We become that team. One retainer. Full innovation capacity.
              </p>
              <a href="https://api.leadconnectorhq.com/widget/bookings/jts-discovery-call" target="_blank" rel="noopener noreferrer">
                <button className="btn-gold">
                  Schedule a Conversation
                  <ArrowRight size={15} />
                </button>
              </a>
            </div>

            <div className="fade-up grid grid-cols-1 gap-4" style={{ transitionDelay: "120ms" }}>
              {[
                { role: "Fractional CTO", desc: "Technology leadership and architecture decisions without the overhead." },
                { role: "AI Strategist", desc: "Identify where AI creates real ROI in your specific workflows." },
                { role: "Automation Specialist", desc: "Design and deploy automations that eliminate repetitive work." },
                { role: "Systems Architect", desc: "Connect your tools, data, and teams into a cohesive operating system." },
                { role: "Software Advisor", desc: "Navigate build vs. buy decisions with an experienced guide." },
              ].map((item, i) => (
                <div
                  key={item.role}
                  className="flex items-start gap-4 bg-white/5 border border-white/10 rounded-lg px-5 py-4"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <CheckCircle size={16} className="text-[#E8AE2D] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-white font-bold text-sm mb-0.5" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {item.role}
                    </div>
                    <div className="text-white/50 text-xs leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
