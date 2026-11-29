export const credentials = {
  legalName: "JRWorks Technical Solutions LLC",
  dba: "JRWorks TS",
  contactRole: "Account Director",
  email: "jwells@jrworksts.com",
  phone: "757-303-8058",
  address: "319 N Mesquite St Unit 4, Corpus Christi, TX 78401",
  uei: "MG94GX7CLA77",
  cage: "22WX4",
  certifications: ["SBA HUBZone Certified", "CMBL Registered"],
  naics: ["541810", "541820", "541613", "541511", "541512", "541430", "541890", "541910", "541611", "541690", "611430"],
  primaryNaics: "541810, Advertising Agencies",
};

export const credentialLine = "SBA HUBZone Certified | CMBL Registered | UEI: MG94GX7CLA77 | CAGE: 22WX4 | NAICS: 541810, 541820, 541613, 541511, 541512, 541430, 541910, 611430";

export const capabilities = [
  {
    id: "communications",
    number: "01",
    icon: "Megaphone",
    title: "Strategic Communications and Campaign Delivery",
    description: "Plans, messages, media, and content that make public information clear, relevant, and actionable for the people a program needs to reach.",
    deliverables: ["Communications and campaign planning", "Brand and message platforms", "Paid, social, email, and display media", "Content production and performance reporting"],
    outcome: "Clearer public information, stronger engagement, and measurable campaign delivery.",
    naics: ["541810", "541820", "541890"],
  },
  {
    id: "digital-modernization",
    number: "02",
    icon: "PanelsTopLeft",
    title: "Web, Software, and Digital Modernization",
    description: "Public-facing websites, web applications, portals, and integrations designed around real user needs, practical administration, and sustainable delivery.",
    deliverables: ["Website and web application development", "CMS implementation and content architecture", "UX and UI design", "Portals, integrations, and custom software"],
    outcome: "More usable public services and dependable digital systems.",
    naics: ["541511", "541512"],
  },
  {
    id: "accessibility",
    number: "03",
    icon: "Accessibility",
    title: "Digital Accessibility and Document Compliance",
    description: "Accessibility reviews, remediation, and accessible design practices for websites, PDFs, digital documents, and content workflows.",
    deliverables: ["Website accessibility reviews", "PDF remediation and document tagging", "Section 508 support", "WCAG-aware design and accessible content workflows"],
    outcome: "More inclusive access and lower digital-compliance risk.",
    naics: ["541430", "541511", "541512"],
  },
  {
    id: "research",
    number: "04",
    icon: "ChartNoAxesCombined",
    title: "Research, Data, and Performance Insights",
    description: "Research and reporting that help teams understand audiences, make defensible choices, and communicate performance with confidence.",
    deliverables: ["Audience and market research", "Survey design and administration", "Data visualization and dashboards", "Competitive analysis and performance benchmarking"],
    outcome: "Better decisions and defensible performance reporting.",
    naics: ["541910", "541613"],
  },
  {
    id: "engagement",
    number: "05",
    icon: "UsersRound",
    title: "Program Engagement and Capacity Building",
    description: "Stakeholder engagement, facilitation, training, and advisory support that helps public programs become understood, adopted, and sustained.",
    deliverables: ["Stakeholder engagement and facilitation", "Workshops and staff training", "Program planning and executive advisory", "Community outreach and engagement"],
    outcome: "Programs that are understood, adopted, and sustained.",
    naics: ["541611", "541613", "611430"],
  },
  {
    id: "place",
    number: "06",
    icon: "MapPinned",
    title: "Place, Visitor, and Community Experience",
    description: "Digital experience, content, communications, and visibility work for destinations, visitor-serving organizations, and place-based programs.",
    deliverables: ["Destination marketing and visitor information", "Public-facing content and websites", "Reputation and review systems", "Local digital visibility and reporting"],
    outcome: "A stronger and more accessible public or visitor experience.",
    naics: ["541810", "541820", "541890"],
  },
] as const;

export const audiences = [
  {
    id: "public-agencies",
    number: "01",
    icon: "Landmark",
    title: "Government and Public Agencies",
    description: "Public communication, accessible websites and documents, outreach, reporting, program adoption, and staff capacity support.",
    question: "Can JRWorks deliver reliably, accessibly, and within a public procurement process?",
  },
  {
    id: "higher-education",
    number: "02",
    icon: "GraduationCap",
    title: "Higher Education and Workforce Programs",
    description: "Enrollment communication, program marketing, learner-facing websites, audience research, accessible content, and performance measurement.",
    question: "Does JRWorks understand prospective students, working adults, public programs, and measurable engagement?",
  },
  {
    id: "destination",
    number: "03",
    icon: "Compass",
    title: "Destination Organizations and Place-Based Groups",
    description: "Visitor information, destination experience, stakeholder communication, digital visibility, web access, and public-facing content.",
    question: "Can JRWorks improve destination engagement and the public-facing digital experience?",
  },
  {
    id: "community",
    number: "04",
    icon: "HeartHandshake",
    title: "Community and Economic-Development Programs",
    description: "Stakeholder platforms, outreach, reports, digital tools, program visibility, and accessible communication for complex community initiatives.",
    question: "Can JRWorks translate complex programs into accessible, useful communication and digital systems?",
  },
  {
    id: "teaming",
    number: "05",
    icon: "Network",
    title: "Government Primes and Technical Partners",
    description: "Specialist communications, creative, web, accessibility, training, research, and engagement support within defined workstreams.",
    question: "Can JRWorks fill a defined workstream with a credible, accountable, in-house agency team?",
  },
  {
    id: "hospitality",
    number: "06",
    icon: "Building2",
    title: "Hospitality and Public-Facing Services",
    description: "Digital guest experience, website redesign, campaigns, reputation, conversion, and content for visitor and service organizations.",
    question: "Can JRWorks apply a public-engagement discipline to improve customer or visitor experience?",
  },
] as const;

export const selectedExperience = [
  {
    id: "community-program-support",
    category: "Community Program Support",
    title: "Technology, Marketing, and Program Development Support",
    challenge: "Community-awareness initiatives can require coordinated technology consulting, marketing support, program development, and public-facing information that helps people understand how to participate.",
    solution: "Signed support documentation describes technology consulting, marketing support, program development, and community-awareness initiatives connected to an arts program for at-risk youth.",
    outcome: "The signed documentation supports the stated service scope. It does not provide a public performance metric, project value, performance period, or authorized client contact for publication.",
    relevance: "Relevant to community programs, public partners, and mission-led organizations that need coordinated digital, communications, and program-development support.",
    verification: "Signed support documentation is on file. Customer eligibility, recency, reference permission, and official contact details must be verified for the specific solicitation before submission.",
  },
  {
    id: "web-application-support",
    category: "Web and Technical Delivery",
    title: "Website, Custom Application, and Ongoing Technical Support",
    challenge: "Organizations with public-facing digital services need a website and technical delivery approach that can extend beyond launch to web-based programming, custom application needs, maintenance, and advisory support.",
    solution: "Signed support documentation describes multi-year website development, web-based programming and custom application development, ongoing website maintenance, and technical consulting.",
    outcome: "The signed documentation supports the stated service scope. It does not provide a public performance metric, project value, performance period, or authorized client contact for publication.",
    relevance: "Relevant to public-facing website modernization, web application delivery, technical consulting, and ongoing digital-service support workstreams.",
    verification: "Signed support documentation is on file. Customer eligibility, recency, reference permission, and official contact details must be verified for the specific solicitation before submission.",
  },
] as const;

export const inquiryTypes = {
  capabilities: {
    label: "Request a Capabilities Statement",
    shortLabel: "Capabilities Statement",
    description: "For procurement officials, small-business offices, primes, and program teams that need a concise agency profile.",
  },
  briefing: {
    label: "Schedule a Capability Briefing",
    shortLabel: "Capability Briefing",
    description: "For program managers, partners, and small-business offices exploring a potential workstream.",
  },
  accessibility: {
    label: "Request an Accessibility Review",
    shortLabel: "Accessibility Review",
    description: "For public websites, PDFs, scanned documents, and digital content workflows that need an accessibility-focused review.",
  },
  project: {
    label: "Discuss a Communications or Digital Project",
    shortLabel: "Project Inquiry",
    description: "For agencies, higher education, destination organizations, community programs, and commercial clients with a defined need.",
  },
  teaming: {
    label: "Explore Teaming Opportunities",
    shortLabel: "Teaming Opportunity",
    description: "For prime contractors and technical partners seeking communications, creative, web, accessibility, research, training, or engagement support.",
  },
} as const;

export type InquiryType = keyof typeof inquiryTypes;
