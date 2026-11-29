import { capabilities } from "./publicAgency";

export type CapabilityId = (typeof capabilities)[number]["id"];

type StatementDetail = {
  label: string;
  audience: string;
  deliveryContext: string;
  nextStep: string;
  relatedServicePath: string;
  contactWorkstream: string;
  documentUrl: string;
};

const statementDetails: Record<CapabilityId, StatementDetail> = {
  communications: {
    label: "Strategic Communications and Campaign Delivery",
    audience: "Public agencies, programs, and mission-led organizations that need information, messages, and campaigns people can understand and act on.",
    deliveryContext: "JRWorks connects planning, content and creative, media, and reporting around a defined audience, message, and public outcome. Work can begin with a single campaign or support a coordinated communications program.",
    nextStep: "Share the audience, public-information need, campaign objective, and timing you are evaluating.",
    relatedServicePath: "/capabilities#communications",
    contactWorkstream: "Strategic communications or campaign delivery",
    documentUrl: "/assets/JRWorks_communications_Capability_Statement_784ff9e7.pdf",
  },
  "digital-modernization": {
    label: "Web, Software, and Digital Modernization",
    audience: "Organizations improving public-facing websites, web applications, content systems, portals, or digital service experiences.",
    deliveryContext: "JRWorks organizes digital work around real user needs, practical administration, content ownership, accessibility considerations, and a sustainable handoff. The work can range from focused experience improvements to a broader modernization effort.",
    nextStep: "Share the public-facing service, current platform context, user need, and modernization objective you are evaluating.",
    relatedServicePath: "/capabilities#digital-modernization",
    contactWorkstream: "Web, software, or digital modernization",
    documentUrl: "/assets/JRWorks_digital_modernization_Capability_Statement_569e001d.pdf",
  },
  accessibility: {
    label: "Digital Accessibility and Document Compliance",
    audience: "Teams responsible for public websites, PDFs, scanned documents, and digital content workflows that need an accessibility-focused review or remediation path.",
    deliveryContext: "JRWorks provides scope-based accessibility reviews, document remediation, Section 508 support, and WCAG-aware design. We identify practical priorities and do not claim full compliance without a documented review and applicable scope.",
    nextStep: "Share the website, document set, content workflow, or accessibility concern you would like reviewed.",
    relatedServicePath: "/accessibility",
    contactWorkstream: "Digital accessibility or document remediation",
    documentUrl: "/assets/JRWorks_accessibility_Capability_Statement_1dee2198.pdf",
  },
  research: {
    label: "Research, Data, and Performance Insights",
    audience: "Program, communications, and leadership teams that need audience insight, practical measurement, defensible reporting, or a clearer decision-making foundation.",
    deliveryContext: "JRWorks combines research design, analysis, visualization, and reporting with the communications and program context behind the data. Work can support a campaign, service improvement, planning process, or recurring performance review.",
    nextStep: "Share the decision, audience question, performance concern, or reporting need you are working through.",
    relatedServicePath: "/capabilities#research",
    contactWorkstream: "Research, data, or performance insights",
    documentUrl: "/assets/JRWorks_research_Capability_Statement_55eda8ad.pdf",
  },
  engagement: {
    label: "Program Engagement and Capacity Building",
    audience: "Public programs, institutions, and partners that need stakeholders, staff, or community audiences to understand, adopt, and sustain an initiative.",
    deliveryContext: "JRWorks pairs stakeholder engagement, facilitation, training, and advisory support with clear communication and delivery planning. The goal is a workable program path, not a one-time outreach event.",
    nextStep: "Share the program, stakeholder group, adoption challenge, and capacity-building objective you are evaluating.",
    relatedServicePath: "/capabilities#engagement",
    contactWorkstream: "Program engagement, facilitation, or training",
    documentUrl: "/assets/JRWorks_engagement_Capability_Statement_68015c69.pdf",
  },
  place: {
    label: "Place, Visitor, and Community Experience",
    audience: "Destination organizations, visitor-serving groups, and place-based programs that need clearer public information, stronger digital visibility, and a more useful experience for visitors or communities.",
    deliveryContext: "JRWorks connects visitor information, content, websites, visibility, and reporting around the audience journey. Work can begin with a focused public-facing improvement or a coordinated place-marketing workstream.",
    nextStep: "Share the destination, visitor, community, or public-facing experience you want to improve.",
    relatedServicePath: "/capabilities#place",
    contactWorkstream: "Place, visitor, or community experience",
    documentUrl: "/assets/JRWorks_place_Capability_Statement_270a70e1.pdf",
  },
};

export const capabilityStatements = capabilities.map((capability) => {
  const detail = statementDetails[capability.id];
  return {
    ...capability,
    ...detail,
    path: `/capability-statements/${capability.id}`,
    workstream: detail.contactWorkstream,
  };
});

export function getCapabilityStatement(id: string | undefined) {
  return capabilityStatements.find((statement) => statement.id === id);
}

export function getCapabilityStatementPath(id: CapabilityId) {
  return `/capability-statements/${id}`;
}
