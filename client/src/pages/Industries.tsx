/*
 * Industries Page JRWorksTS
 * Hero: dark. All body content sections: white / light-gray.
 */

import { useFadeUp } from "@/hooks/useFadeUp";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { ArrowRight } from "lucide-react";

const industries = [
  {
    num: "01",
    title: "Small Business",
    tagline: "Technology without the full-time team.",
    problems: [
      "Too much time spent on manual, repetitive tasks",
      "No clear system for generating consistent leads",
      "Technology decisions made without a strategy",
      "Growing pains without scalable processes",
    ],
    solutions: [
      "Workflow automation to reclaim staff time",
      "CRM and lead generation systems",
      "Fractional technology leadership",
      "Custom software replacing manual processes",
    ],
    metrics: ["40% reduction in admin time", "3x more qualified leads", "Scalable systems built for growth"],
  },
  {
    num: "02",
    title: "Nonprofit Organizations",
    tagline: "Greater impact through operational efficiency.",
    problems: [
      "Limited budget for technology and staff",
      "Manual donor management and reporting",
      "Difficulty demonstrating program impact",
      "Disconnected systems creating data gaps",
    ],
    solutions: [
      "Donor CRM implementation and automation",
      "Impact reporting dashboards",
      "Grant technology consulting",
      "Volunteer management systems",
    ],
    metrics: ["35% reduction in admin costs", "Improved donor retention", "Real-time impact visibility"],
  },
  {
    num: "03",
    title: "Startups",
    tagline: "Technical leadership without the full-time hire.",
    problems: [
      "Need technical leadership without CTO cost",
      "Product development without an internal team",
      "Scaling technology as the business grows",
      "Choosing the right technology stack",
    ],
    solutions: [
      "Fractional CTO and technical advisory",
      "MVP and product development",
      "Technology roadmap and architecture",
      "AI and automation integration from day one",
    ],
    metrics: ["Faster time to market", "Lower development costs", "Scalable architecture from the start"],
  },
  {
    num: "04",
    title: "Economic Development",
    tagline: "Technology driving community growth.",
    problems: [
      "Disconnected stakeholders and organizations",
      "Manual reporting and grant compliance",
      "No platform for community engagement",
      "Difficulty measuring program outcomes",
    ],
    solutions: [
      "Community platform development",
      "Stakeholder communication systems",
      "Outcome tracking and reporting dashboards",
      "Workforce development technology",
    ],
    metrics: ["Connected stakeholders across organizations", "Streamlined grant reporting", "Measurable community impact"],
  },
  {
    num: "05",
    title: "Professional Services",
    tagline: "Systems that let you focus on clients.",
    problems: [
      "Administrative work consuming billable hours",
      "Inconsistent client onboarding and communication",
      "No system for tracking leads and pipeline",
      "Manual invoicing and project management",
    ],
    solutions: [
      "Client portal development",
      "CRM and pipeline automation",
      "AI-powered scheduling and communication",
      "Business intelligence and reporting",
    ],
    metrics: ["More billable hours per week", "Consistent client experience", "Faster lead-to-client conversion"],
  },
  {
    num: "06",
    title: "Hospitality",
    tagline: "Better guest experiences through technology.",
    problems: [
      "Missed bookings and slow response times",
      "Manual reservation and communication workflows",
      "No system for capturing and acting on reviews",
      "Disconnected marketing and operations",
    ],
    solutions: [
      "AI receptionist and booking automation",
      "Reputation management systems",
      "Customer retention and loyalty automation",
      "Operations and staff workflow tools",
    ],
    metrics: ["80% reduction in missed inquiries", "Improved online reputation", "Higher repeat customer rate"],
  },
  {
    num: "07",
    title: "Creative Industries",
    tagline: "Business systems for creative organizations.",
    problems: [
      "Inconsistent client acquisition and revenue",
      "No system for managing projects and deliverables",
      "Difficulty scaling without losing creative quality",
      "Manual administrative work limiting capacity",
    ],
    solutions: [
      "Client acquisition and lead generation systems",
      "Project management and client portal tools",
      "Content automation and distribution",
      "Revenue growth and retention systems",
    ],
    metrics: ["Predictable revenue growth", "More capacity for creative work", "Streamlined client management"],
  },
  {
    num: "08",
    title: "Higher Education",
    tagline: "Enrollment growth and brand strategy for colleges and universities.",
    problems: [
      "Enrollment targets not being met despite significant media spend",
      "Marketing campaigns that look like every other university's campaigns",
      "No clear attribution connecting advertising spend to enrolled students",
      "Difficulty reaching working professionals considering graduate programs",
    ],
    solutions: [
      "AI-powered audience targeting and enrollment funnel strategy",
      "Multi-channel media planning and purchasing (Google, Meta, LinkedIn, programmatic)",
      "Brand platform development and creative campaign execution",
      "Campaign analytics and ROI reporting tied to enrollment outcomes",
    ],
    metrics: [
      "Increased application volume through targeted digital campaigns",
      "Improved cost-per-enrolled-student across media channels",
      "Stronger brand recognition among prospective graduate students",
    ],
  },
];

export default function Industries() {
  const pageRef = useFadeUp();

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#111111]">
      <SEO
        title="Industries We Serve | Higher Education, Small Business, Nonprofit & More | JRWorks Technical Solutions"
        description="JRWorks Technical Solutions works with higher education institutions, small businesses, nonprofits, and professional services organizations to solve growth challenges through AI, automation, and strategic marketing systems."
        canonical="/industries"
        ogType="website"
      />
      <Navigation />

      {/* Hero (stays dark) */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-[#111111]">
        <div className="absolute inset-0 dot-grid opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/80 to-[#111111]" />
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <div className="section-label mb-5">Who We Serve</div>
            <h1
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-4xl lg:text-6xl font-black tracking-tight text-white mb-6"
            >
              Solutions For Organizations
              <br />
              <span className="text-[#E8AE2D]">That Want To Grow</span>
            </h1>
            <p className="text-white/55 text-xl leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
              We work with organizations across industries to solve specific business problems through technology, automation, and strategic systems.
            </p>
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="py-16 bg-[#F8F8F8] fade-section">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
            {industries.map((ind, i) => (
              <a
                key={ind.num}
                href={`#industry-${ind.num}`}
                className="fade-up service-card group"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="section-label mb-3">{ind.num}</div>
                <h3
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                  className="text-[#111111] font-bold text-xl mb-2"
                >
                  {ind.title}
                </h3>
                <p className="text-[#666666] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {ind.tagline}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Industry Details */}
      {industries.map((ind, idx) => (
        <section
          key={ind.num}
          id={`industry-${ind.num}`}
          className={`py-20 fade-section ${idx % 2 === 1 ? "bg-[#F8F8F8]" : "bg-white"}`}
        >
          <div className="container">
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Header */}
              <div className="fade-up">
                <div className="section-label mb-3">{ind.num}</div>
                <h2
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                  className="text-3xl font-black tracking-tight text-[#111111] mb-3"
                >
                  {ind.title}
                </h2>
                <p className="text-[#E8AE2D] text-sm font-semibold mb-8" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  {ind.tagline}
                </p>

                <h4
                  className="text-[#111111]/40 text-xs font-bold tracking-[0.15em] uppercase mb-4"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Success Metrics
                </h4>
                <ul className="space-y-3">
                  {ind.metrics.map((m) => (
                    <li key={m} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E8AE2D] shrink-0" />
                      <span className="text-[#555555] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Problems */}
              <div className="fade-up" style={{ transitionDelay: "80ms" }}>
                <h4
                  className="text-[#111111]/40 text-xs font-bold tracking-[0.15em] uppercase mb-5"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Common Problems
                </h4>
                <ul className="space-y-3 mb-8">
                  {ind.problems.map((p) => (
                    <li key={p} className="flex items-start gap-3 bg-white border border-[#E8E8E8] rounded px-4 py-3">
                      <span className="text-red-400 mt-0.5 shrink-0 text-xs font-bold">&#x2715;</span>
                      <span className="text-[#555555] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Solutions */}
              <div className="fade-up" style={{ transitionDelay: "160ms" }}>
                <h4
                  className="text-[#111111]/40 text-xs font-bold tracking-[0.15em] uppercase mb-5"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Recommended Solutions
                </h4>
                <ul className="space-y-3 mb-8">
                  {ind.solutions.map((s) => (
                    <li key={s} className="flex items-start gap-3 bg-[#FFF8E7] border border-[#E8AE2D]/20 rounded px-4 py-3">
                      <span className="text-[#E8AE2D] mt-0.5 shrink-0 text-xs font-bold">&#x2713;</span>
                      <span className="text-[#444444] text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>{s}</span>
                    </li>
                  ))}
                </ul>
                <a href="https://api.leadconnectorhq.com/widget/bookings/jts-discovery-call" target="_blank" rel="noopener noreferrer">
                  <button className="btn-gold text-xs">
                    Discuss Your Challenges
                    <ArrowRight size={14} />
                  </button>
                </a>
              </div>
            </div>
          </div>
        </section>
      ))}

      <Footer />
    </div>
  );
}
