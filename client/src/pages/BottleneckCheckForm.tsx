/*
 * Bottleneck Check™ Assessment Intake Form
 * Multi-step form that collects pre-call questionnaire data.
 * Hero: dark. Form: white.
 */

import { useState } from "react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { trpc } from "@/lib/trpc";
import { useSpamTrap } from "@/components/SpamTrap";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
} from "lucide-react";

// ─── Assessment area definitions ─────────────────────────────────────────────

const AREAS = [
  {
    key: "salesIssues" as const,
    label: "Sales & Lead Generation",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Not enough leads coming in",
      "Lead quality is poor",
      "Missed sales opportunities",
      "Sales process is inconsistent",
      "Low conversion rate",
      "No clear follow-up system",
    ],
  },
  {
    key: "followUpIssues" as const,
    label: "Customer Follow-Up",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Slow response times to inquiries",
      "Leads fall through the cracks",
      "No automated follow-up in place",
      "Customer communication is inconsistent",
      "No lead nurturing system",
      "Missed follow-up appointments",
    ],
  },
  {
    key: "operationsIssues" as const,
    label: "Operations & Workflow",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Too much manual and repetitive work",
      "Processes are not documented",
      "Team bottlenecks slow things down",
      "Onboarding new staff takes too long",
      "Workflows break down under growth",
      "No clear SOPs in place",
    ],
  },
  {
    key: "technologyIssues" as const,
    label: "Technology & Automation",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Software tools do not talk to each other",
      "Not using automation where we could",
      "Unsure how to implement AI in our business",
      "Using too many disconnected tools",
      "Technology is underutilized",
      "No clear tech strategy",
    ],
  },
  {
    key: "marketingIssues" as const,
    label: "Marketing & Visibility",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Marketing is inconsistent or nonexistent",
      "Not sure which channels are working",
      "Website does not generate leads",
      "No content strategy",
      "Low brand visibility in the market",
      "Advertising is not producing ROI",
    ],
  },
  {
    key: "dataIssues" as const,
    label: "Data & Reporting",
    description: "Which of these are challenges in your business right now?",
    options: [
      "No visibility into key business metrics",
      "Reporting is manual and time-consuming",
      "Not tracking the right KPIs",
      "Decisions are made without data",
      "No dashboard or reporting system",
      "Data is scattered across multiple tools",
    ],
  },
  {
    key: "ownerDependencyIssues" as const,
    label: "Owner Dependency",
    description: "Which of these are challenges in your business right now?",
    options: [
      "Business cannot run without me",
      "I am the bottleneck in most decisions",
      "Delegation is difficult or not happening",
      "Hard to take time off",
      "Team lacks the authority to act independently",
      "Business is not scalable in its current form",
    ],
  },
];

type AreaKey = (typeof AREAS)[number]["key"];

interface FormData {
  name: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  industry: string;
  teamSize: string;
  salesIssues: string[];
  followUpIssues: string[];
  operationsIssues: string[];
  technologyIssues: string[];
  marketingIssues: string[];
  dataIssues: string[];
  ownerDependencyIssues: string[];
  biggestChallenge: string;
  desiredOutcome: string;
}

const INITIAL: FormData = {
  name: "",
  company: "",
  email: "",
  phone: "",
  website: "",
  industry: "",
  teamSize: "",
  salesIssues: [],
  followUpIssues: [],
  operationsIssues: [],
  technologyIssues: [],
  marketingIssues: [],
  dataIssues: [],
  ownerDependencyIssues: [],
  biggestChallenge: "",
  desiredOutcome: "",
};

const TEAM_SIZES = ["Solo / Just me", "2-5", "6-15", "16-50", "50+"];

// Steps: 0 = contact info, 1-7 = assessment areas, 8 = open-ended, 9 = success
const TOTAL_STEPS = 9; // 0 through 8

export default function BottleneckCheckForm() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(INITIAL);
  const { spamFields, trap } = useSpamTrap();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitMutation = trpc.bottleneckCheck.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => setError(err.message || "Something went wrong. Please try again."),
  });

  const toggleOption = (key: AreaKey, option: string) => {
    setForm((prev) => {
      const current = prev[key] as string[];
      return {
        ...prev,
        [key]: current.includes(option)
          ? current.filter((o) => o !== option)
          : [...current, option],
      };
    });
  };

  const canProceedStep0 =
    form.name.trim() !== "" &&
    form.company.trim() !== "" &&
    form.email.trim() !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const handleSubmit = () => {
    setError(null);
    submitMutation.mutate({ ...form, ...spamFields });
  };

  const progress = Math.round((step / TOTAL_STEPS) * 100);

  if (submitted) {
    return (
      <div className="min-h-screen bg-white text-[#111111]">
        <SEO
          title="Assessment Submitted | Bottleneck Check™ | JRWorks Technical Solutions"
          description="Your Bottleneck Check™ assessment has been submitted. We will be in touch shortly to schedule your session."
          canonical="/bottleneck-check/assessment"
        />
        <Navigation />
        <section className="min-h-screen flex items-center justify-center bg-[#F8F8F8] pt-20">
          <div className="max-w-lg mx-auto text-center px-6">
            <div className="w-20 h-20 rounded-full bg-[#E8AE2D]/15 flex items-center justify-center mx-auto mb-8">
              <CheckCircle size={40} className="text-[#E8AE2D]" />
            </div>
            <h1
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-3xl font-black text-[#111111] mb-4"
            >
              Assessment Submitted
            </h1>
            <p className="text-[#111111]/60 text-lg leading-relaxed mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
              Thank you. We have received your Bottleneck Check™ assessment and will review it before your session.

              Expect to hear from us within one business day to confirm your appointment.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://api.leadconnectorhq.com/widget/bookings/jts-discovery-call"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold inline-flex items-center gap-2 justify-center"
              >
                Schedule Your Session Now
                <ArrowRight size={15} />
              </a>
              <Link href="/">
                <button
                  className="flex items-center gap-2 border border-[#E8E8E8] text-[#111111]/70 hover:text-[#111111] hover:border-[#111111]/30 font-bold text-sm tracking-widest uppercase px-8 py-4 rounded transition-all duration-200"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Back to Home
                </button>
              </Link>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white text-[#111111]">
      {trap}
      <SEO
        title="Start Your Bottleneck Check™ | JRWorks Technical Solutions"
        description="Complete the Bottleneck Check™ intake form so we can identify the bottlenecks limiting your growth before your free session."
        canonical="/bottleneck-check/assessment"
      />
      <Navigation />

      {/* Hero */}
      <section className="pt-28 pb-12 bg-[#111111]">
        <div className="container">
          <div className="max-w-2xl">
            <div className="section-label mb-4">Free Assessment</div>
            <h1
              style={{ fontFamily: "'Montserrat', sans-serif" }}
              className="text-3xl lg:text-5xl font-black tracking-tight text-white mb-4"
            >
              Bottleneck Check™
              <br />
              <span className="text-[#E8AE2D]">Assessment Form</span>
            </h1>
            <p className="text-white/55 text-base leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
              This takes about 5 minutes. Your answers help us walk into your session already knowing where to focus.
            </p>
          </div>
        </div>
      </section>

      {/* Progress bar */}
      <div className="h-1 bg-[#E8E8E8]">
        <div
          className="h-1 bg-[#E8AE2D] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Form body */}
      <section className="py-16 bg-[#F8F8F8]">
        <div className="container">
          <div className="max-w-2xl mx-auto">

            {/* Step indicator */}
            <div className="text-sm text-[#111111]/40 mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
              Step {step + 1} of {TOTAL_STEPS + 1}
            </div>

            {/* ── STEP 0: Contact info ── */}
            {step === 0 && (
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-8">
                <h2
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                  className="text-2xl font-black text-[#111111] mb-2"
                >
                  Tell Us About Yourself
                </h2>
                <p className="text-[#111111]/50 text-sm mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                  We use this to prepare for your session and follow up with your results.
                </p>

                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Your Name <span className="text-[#E8AE2D]">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Jeremy Wells"
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Company Name <span className="text-[#E8AE2D]">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                        placeholder="Acme Corp"
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Email Address <span className="text-[#E8AE2D]">*</span>
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="you@company.com"
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="(361) 555-0100"
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Website
                      </label>
                      <input
                        type="url"
                        value={form.website}
                        onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                        placeholder="https://yourcompany.com"
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        Industry
                      </label>
                      <input
                        type="text"
                        value={form.industry}
                        onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                        placeholder="HVAC, Nonprofit, Insurance..."
                        className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#111111] mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      Team Size
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {TEAM_SIZES.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, teamSize: size }))}
                          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-150 ${
                            form.teamSize === size
                              ? "bg-[#E8AE2D] border-[#E8AE2D] text-[#111111]"
                              : "bg-white border-[#E8E8E8] text-[#111111]/60 hover:border-[#E8AE2D]/50"
                          }`}
                          style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleNext}
                    disabled={!canProceedStep0}
                    className="btn-gold disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEPS 1-7: Assessment areas ── */}
            {step >= 1 && step <= 7 && (() => {
              const area = AREAS[step - 1];
              const selected = form[area.key] as string[];
              return (
                <div className="bg-white border border-[#E8E8E8] rounded-xl p-8">
                  <div
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                    className="text-[#E8AE2D] font-black text-xs tracking-[0.18em] uppercase mb-3"
                  >
                    Area {step} of 7
                  </div>
                  <h2
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                    className="text-2xl font-black text-[#111111] mb-2"
                  >
                    {area.label}
                  </h2>
                  <p className="text-[#111111]/50 text-sm mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {area.description} Select all that apply.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {area.options.map((option) => {
                      const isSelected = selected.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => toggleOption(area.key, option)}
                          className={`text-left px-5 py-4 rounded-lg border transition-all duration-150 ${
                            isSelected
                              ? "bg-[#E8AE2D]/10 border-[#E8AE2D] text-[#111111]"
                              : "bg-white border-[#E8E8E8] text-[#111111]/65 hover:border-[#E8AE2D]/40"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${
                              isSelected ? "bg-[#E8AE2D] border-[#E8AE2D]" : "border-[#CCCCCC]"
                            }`}>
                              {isSelected && (
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                  <path d="M1 4L3.5 6.5L9 1" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              )}
                            </div>
                            <span className="text-sm leading-snug" style={{ fontFamily: "'Inter', sans-serif" }}>
                              {option}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <button
                      onClick={handleBack}
                      className="flex items-center gap-2 text-[#111111]/50 hover:text-[#111111] font-bold text-sm tracking-wide transition-colors"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      <ArrowLeft size={14} />
                      Back
                    </button>
                    <button
                      onClick={handleNext}
                      className="btn-gold inline-flex items-center gap-2"
                    >
                      {step === 7 ? "Almost Done" : "Next Area"}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* ── STEP 8: Open-ended questions ── */}
            {step === 8 && (
              <div className="bg-white border border-[#E8E8E8] rounded-xl p-8">
                <h2
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                  className="text-2xl font-black text-[#111111] mb-2"
                >
                  Two Final Questions
                </h2>
                <p className="text-[#111111]/50 text-sm mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                  These help us understand what matters most to you going into the session.
                </p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      What is the single biggest challenge your business is facing right now?
                    </label>
                    <textarea
                      value={form.biggestChallenge}
                      onChange={(e) => setForm((f) => ({ ...f, biggestChallenge: e.target.value }))}
                      rows={4}
                      placeholder="Describe it in your own words..."
                      className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors resize-none"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#111111] mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      What does success look like for you 12 months from now?
                    </label>
                    <textarea
                      value={form.desiredOutcome}
                      onChange={(e) => setForm((f) => ({ ...f, desiredOutcome: e.target.value }))}
                      rows={4}
                      placeholder="Describe your ideal outcome..."
                      className="w-full border border-[#E8E8E8] rounded-lg px-4 py-3 text-[#111111] text-sm focus:outline-none focus:border-[#E8AE2D] transition-colors resize-none"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    />
                  </div>
                </div>

                {error && (
                  <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {error}
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 text-[#111111]/50 hover:text-[#111111] font-bold text-sm tracking-wide transition-colors"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    <ArrowLeft size={14} />
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending}
                    className="btn-gold inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitMutation.isPending ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Assessment
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
