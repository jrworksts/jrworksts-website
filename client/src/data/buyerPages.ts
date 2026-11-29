export type BuyerPage = {
  id: "public-agencies" | "higher-education" | "government-teaming";
  path: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  outcomes: Array<{ label: string; detail: string }>;
  focusTitle: string;
  focusDescription: string;
  focusCards: Array<{ icon: "Landmark" | "PanelsTopLeft" | "Accessibility" | "Megaphone" | "BarChart3" | "GraduationCap" | "UsersRound" | "Network" | "FileCheck2"; title: string; description: string }>;
  deliveryTitle: string;
  deliveryDescription: string;
  deliverySteps: Array<{ number: string; title: string; description: string }>;
  readinessTitle: string;
  readinessDescription: string;
  readinessItems: string[];
  closingTitle: string;
  closingDescription: string;
};

export const buyerPages: Record<BuyerPage["id"], BuyerPage> = {
  "public-agencies": {
    id: "public-agencies",
    path: "/public-agencies",
    eyebrow: "For Public Agencies",
    title: "Make public information easier to find, use, and trust.",
    accent: "Clear communication and digital access for public-facing work.",
    description: "JRWorks helps government and public agencies connect communications, accessible digital content, public websites, program engagement, and reporting around the outcomes residents and stakeholders need.",
    seoTitle: "Public Agency Communications, Digital Accessibility, and Websites | JRWorks",
    seoDescription: "JRWorks supports public agencies with strategic communications, public websites, digital accessibility, document remediation, community engagement, research, and performance reporting.",
    primaryCta: { href: "/capability-statements", label: "View Capability Statements" },
    secondaryCta: { href: "/contact?request=briefing", label: "Schedule Capability Briefing" },
    outcomes: [
      { label: "Public information", detail: "Clear messages, content systems, and digital paths built around the questions people need answered." },
      { label: "Digital access", detail: "Accessibility reviews, document remediation, Section 508 support, and WCAG-aware design practices." },
      { label: "Program adoption", detail: "Communication, stakeholder engagement, and practical training that support implementation." },
      { label: "Accountable delivery", detail: "Defined work plans, checkpoints, reporting, and a single agency point of accountability." },
    ],
    focusTitle: "Workstreams that help public-facing services hold up in real use.",
    focusDescription: "Engagements can begin with one defined need or connect multiple capabilities around a program, public website, campaign, or service improvement effort.",
    focusCards: [
      { icon: "Megaphone", title: "Public communication and campaigns", description: "Message architecture, public information, content, media, and campaign delivery for complex programs and services." },
      { icon: "PanelsTopLeft", title: "Websites and digital services", description: "Public-facing websites, portals, content architecture, and user journeys that make essential information more usable." },
      { icon: "Accessibility", title: "Accessibility and document remediation", description: "Accessibility-focused reviews, PDF remediation, Section 508 support, and WCAG-aware content and design guidance." },
      { icon: "BarChart3", title: "Research and performance insight", description: "Audience research, reporting, benchmarking, and practical measurement structures for better decisions." },
    ],
    deliveryTitle: "A delivery approach built for clarity, acceptance, and handoff.",
    deliveryDescription: "We create a practical operating path from initial understanding through usable deliverables, stakeholder feedback, and next-step decisions.",
    deliverySteps: [
      { number: "01", title: "Clarify the public need", description: "Align the audience, service or program context, required outcomes, stakeholders, and operating constraints." },
      { number: "02", title: "Define the workstream", description: "Set deliverables, responsibilities, accessibility considerations, feedback points, and acceptance criteria." },
      { number: "03", title: "Build and validate", description: "Develop content, digital assets, research, or engagement materials with practical review and quality controls." },
      { number: "04", title: "Report and transfer", description: "Document progress, share findings, support staff handoff, and identify an actionable next phase." },
    ],
    readinessTitle: "Procurement-ready agency context.",
    readinessDescription: "JRWorks Technical Solutions LLC is an SBA HUBZone Certified, CMBL-registered agency with UEI MG94GX7CLA77 and CAGE 22WX4.",
    readinessItems: [
      "Integrated in-house capability across account direction, strategy, content and creative, and digital media.",
      "Relevant service lines for communications, web and software, accessibility, research, engagement, and training.",
      "Capability statement, project discussion, accessibility review, and teaming inquiry paths available from one contact form.",
    ],
    closingTitle: "Start with the public outcome you need to improve.",
    closingDescription: "Share the program, service, audience, or digital issue you are evaluating. We will help identify a practical workstream and next step.",
  },
  "higher-education": {
    id: "higher-education",
    path: "/higher-education",
    eyebrow: "For Higher Education and Workforce Programs",
    title: "Turn program interest into informed enrollment action.",
    accent: "Program marketing, learner access, and engagement planning.",
    description: "JRWorks helps higher education institutions, workforce programs, and public learning initiatives make program information easier to find, understand, access, and act on.",
    seoTitle: "Higher Education Marketing, Digital Access, and Program Engagement | JRWorks",
    seoDescription: "JRWorks supports higher education and workforce programs with program marketing, enrollment communication, learner-facing websites, accessible content, audience research, and performance insights.",
    primaryCta: { href: "/contact?request=project", label: "Discuss a Program Project" },
    secondaryCta: { href: "/contact?request=briefing", label: "Schedule Capability Briefing" },
    outcomes: [
      { label: "Program clarity", detail: "Clear, audience-aware information that helps prospective learners understand the value and next step." },
      { label: "Learner access", detail: "Accessible content, digital paths, websites, and document experiences that reduce unnecessary friction." },
      { label: "Audience relevance", detail: "Research, messaging, and channel choices shaped by real questions, decision points, and barriers." },
      { label: "Practical insight", detail: "Campaign and engagement reporting that helps teams learn what to improve next." },
    ],
    focusTitle: "Support the full path from discovery to informed action.",
    focusDescription: "The work is not simply awareness. It is a connected information and engagement experience for prospective learners, working adults, employers, partners, and program teams.",
    focusCards: [
      { icon: "GraduationCap", title: "Enrollment communication and program marketing", description: "Message platforms, content, campaign planning, and audience outreach for program discovery and consideration." },
      { icon: "PanelsTopLeft", title: "Learner-facing websites and content", description: "Website, landing page, CMS, UX, and content architecture work that makes essential program information easier to use." },
      { icon: "Accessibility", title: "Accessible digital learning information", description: "Accessibility reviews, document remediation, and WCAG-aware content practices for learner-facing experiences." },
      { icon: "BarChart3", title: "Audience research and performance reporting", description: "Research, benchmarks, analytics, and reporting structures tied to meaningful engagement signals." },
    ],
    deliveryTitle: "Build a learner journey that supports real decisions.",
    deliveryDescription: "We help program teams focus on the questions, digital moments, and information gaps that shape whether someone can move forward with confidence.",
    deliverySteps: [
      { number: "01", title: "Understand the audience", description: "Identify prospective learner questions, decision points, program barriers, and available audience insight." },
      { number: "02", title: "Clarify the message", description: "Organize value, eligibility, timing, outcomes, and next steps into a useful content and message system." },
      { number: "03", title: "Improve the experience", description: "Create accessible digital paths, campaign assets, content, and outreach materials that work together." },
      { number: "04", title: "Measure and refine", description: "Use practical engagement and inquiry signals to guide reporting, iteration, and future program communication." },
    ],
    readinessTitle: "An agency model that complements program teams.",
    readinessDescription: "JRWorks brings a coordinated in-house structure to communications, creative, web, accessibility, research, and engagement work without forcing a generic campaign model on a specific program.",
    readinessItems: [
      "Defined workstreams for program marketing, learner information, digital modernization, accessibility, research, and outreach.",
      "A project approach that can incorporate faculty, staff, workforce, community, employer, and partner perspectives where appropriate.",
      "Clear scopes, feedback points, quality checks, and reporting cadence for a sustainable handoff.",
    ],
    closingTitle: "Give prospective learners a clearer way forward.",
    closingDescription: "Tell us about the program, learner audience, current communications challenge, and anticipated timeline. We will help you identify the right next step.",
  },
  "government-teaming": {
    id: "government-teaming",
    path: "/government-teaming",
    eyebrow: "For Government Primes and Technical Partners",
    title: "Add a specialist workstream without adding delivery friction.",
    accent: "Communications, digital access, and engagement support for public-sector teams.",
    description: "JRWorks is an SBA HUBZone Certified agency that supports prime contractors and technical partners with defined communications, creative, web, accessibility, research, training, and engagement workstreams.",
    seoTitle: "Government Contractor Teaming | Communications, Accessibility, and Digital Services | JRWorks",
    seoDescription: "JRWorks supports government primes and technical partners with public-sector communications, web and software, digital accessibility, research, training, creative, and engagement workstreams.",
    primaryCta: { href: "/contact?request=teaming", label: "Explore Teaming Opportunity" },
    secondaryCta: { href: "/capability-statements", label: "View Capability Statements" },
    outcomes: [
      { label: "Defined support", detail: "A scoped specialist workstream tied to communications, digital experience, accessibility, research, training, or engagement." },
      { label: "In-house coordination", detail: "Capabilities maintained in-house across account direction, strategy, content and creative, and digital media." },
      { label: "Delivery visibility", detail: "Work plans, feedback points, quality controls, escalation path, and reporting suited to the awarded scope." },
      { label: "Procurement context", detail: "SBA HUBZone Certified, CMBL registered, with UEI and CAGE information ready for qualification review." },
    ],
    focusTitle: "Bring in capability where the work needs it most.",
    focusDescription: "JRWorks can complement a broader delivery team with a clear role, practical interfaces, and accountable ownership of the assigned workstream.",
    focusCards: [
      { icon: "Megaphone", title: "Strategic communications and creative", description: "Message systems, campaign delivery, public information, content production, and media support." },
      { icon: "PanelsTopLeft", title: "Web, software, and digital experience", description: "Public-facing websites, web applications, CMS, UX and UI, content architecture, and digital modernization." },
      { icon: "Accessibility", title: "Accessibility and document support", description: "Accessibility reviews, PDF remediation, Section 508 support, and WCAG-aware design and content workflows." },
      { icon: "UsersRound", title: "Research, engagement, and capacity building", description: "Audience research, stakeholder engagement, facilitation, training, reporting, and program support." },
    ],
    deliveryTitle: "A teaming process designed to reduce uncertainty early.",
    deliveryDescription: "We prefer a direct, evidence-based conversation about the opportunity, delivery need, interfaces, constraints, and fit before committing to a workstream.",
    deliverySteps: [
      { number: "01", title: "Review the opportunity", description: "Discuss the solicitation or program context, scope, evaluation priorities, timing, and relevant delivery constraints." },
      { number: "02", title: "Define the workstream", description: "Align responsibilities, deliverables, review cycles, acceptance points, staffing roles, and communication path." },
      { number: "03", title: "Confirm evidence and readiness", description: "Review supportable experience, credential documentation, reference eligibility, and any required forms before representation." },
      { number: "04", title: "Coordinate delivery", description: "Maintain clear reporting, issue escalation, quality assurance, accessibility considerations, and project handoff expectations." },
    ],
    readinessTitle: "Information that makes an early teaming conversation more useful.",
    readinessDescription: "Please include as much of the following as is available. It helps both teams identify fit without overstating readiness or scope.",
    readinessItems: [
      "Solicitation number, agency, due date, scope section, and the workstream you are evaluating.",
      "Any mandatory experience, personnel, insurance, platform, clearance, security, geographic, or past-performance requirements.",
      "Expected role, deliverables, pricing format, contract vehicle context, and proposal or post-award timing.",
    ],
    closingTitle: "Start with the workstream, not a generic capability pitch.",
    closingDescription: "Share the opportunity, the public-sector delivery challenge, and the support you need. We will respond with a direct fit assessment and appropriate next step.",
  },
};
