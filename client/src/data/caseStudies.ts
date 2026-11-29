/*
 * Shared Case Studies Data
 * Used by CaseStudies index page and CaseStudyDetail pages.
 * Each entry has a slug for routing, summary card fields, and full detail content.
 */

export interface CaseStudy {
  slug: string;
  category: string;
  title: string;
  client: string;
  industry: string;
  timeline: string;
  investment: string;
  metric: string;
  metricLabel: string;
  tagline: string;
  before: string;
  after: string;
  results: string[];
  roi: string;
  lesson: string;
  heroImage?: string;
  // Full detail content
  challenge: string;
  approach: string[];
  servicesUsed: string[];
  quote?: { text: string; attribution: string };
  detailResults: { label: string; value: string }[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "the-exchange-restaurant-brand-relaunch",
    heroImage: "/assets/cs-restaurant_b81313e8.jpg",
    category: "Marketing Systems",
    title: "The Exchange Restaurant: From $500K to $1.5M Through Brand Relaunch",
    client: "The Exchange Restaurant",
    industry: "Food & Beverage",
    timeline: "6 months",
    investment: "Strategy + Build + Ongoing Retainer",
    metric: "200%",
    metricLabel: "Revenue Growth",
    tagline: "How an automated content and lead generation system turned a quiet local restaurant into the talk of the town.",
    before: "The Exchange was generating approximately $500,000 per year with minimal digital presence, inconsistent social media, and no structured lead generation. The brand had strong food and a loyal core base but was invisible to new customers. Marketing was reactive and manual, with no system to capture or nurture interest.",
    after: "A fully automated lead generation and content production system relaunched the brand across social media, email, and local search. The restaurant became a recognized name in the community, generating organic buzz and consistent new customer flow. Estimated annual revenue grew to $1.5 million within the engagement period.",
    results: [
      "Revenue grew from $500K to an estimated $1.5M annually",
      "Brand awareness increased 200x in the local market",
      "Social media following and engagement grew consistently month over month",
      "Automated content calendar eliminated manual posting entirely",
      "Lead generation system captured and nurtured new customer interest",
      "The Exchange became a recognized community brand and local favorite",
    ],
    roi: "The brand relaunch generated an estimated $1 million in additional annual revenue. The automated systems reduced the marketing workload on staff to near zero while producing more consistent output than any manual effort had achieved.",
    lesson: "Restaurants do not fail because of bad food. They fail because the right people never hear about them. A systematic approach to brand visibility, combined with automation that keeps the content engine running without constant manual effort, is what separates a neighborhood secret from a community institution.",
    challenge: `The Exchange had everything a great restaurant needs: quality food, a unique atmosphere, and a team that cared. What it lacked was visibility.

In a market where diners discover restaurants through Instagram, Google, and word-of-mouth amplified by social sharing, The Exchange was essentially invisible. Their social media was inconsistent, their Google presence was thin, and there was no system to capture the interest of people who had heard of them but never visited.

The owner knew the potential was there. The dining room had character. The menu was distinctive. But without a marketing infrastructure to communicate that story, the restaurant was leaving significant revenue on the table every single week.

The challenge was not just creating content. It was building a system that could sustain a brand relaunch without requiring the owner or staff to become full-time marketers.`,
    approach: [
      "Brand audit and positioning: We started by defining what made The Exchange genuinely different and built a brand voice and visual identity that could carry across every channel consistently.",
      "Content system build: We designed and implemented an automated content calendar covering Instagram, Facebook, and Google Business. Content was batched, scheduled, and published automatically, so the restaurant's social presence stayed active without daily manual effort.",
      "Lead generation infrastructure: We built a lead capture system tied to promotions, events, and email sign-ups that allowed The Exchange to build a direct audience they owned, independent of social media algorithms.",
      "Community presence strategy: We identified local events, partnerships, and community moments where The Exchange could show up and be seen, turning the restaurant into a community participant rather than just a place to eat.",
      "Reputation and review management: We implemented a system to proactively request reviews from satisfied guests, dramatically improving the restaurant's Google rating and local search visibility.",
      "Performance tracking: Monthly reporting tracked follower growth, engagement rates, lead capture volume, and estimated revenue attribution so we could optimize the system continuously.",
    ],
    servicesUsed: ["Growth Systems", "AI & Automation", "Workflow Design", "Strategic Consulting"],
    quote: {
      text: "We went from hoping people would find us to having a system that brought them in consistently. The Exchange is now the kind of place people bring their out-of-town guests to show off. That is a completely different position than where we started.",
      attribution: "Owner, The Exchange Restaurant",
    },
    detailResults: [
      { label: "Revenue Growth", value: "$500K to $1.5M est." },
      { label: "Brand Awareness", value: "200x increase" },
      { label: "Content Output", value: "Fully automated" },
      { label: "Engagement Growth", value: "Consistent MoM" },
      { label: "Timeline", value: "6 months" },
      { label: "Community Recognition", value: "Talk of the town" },
    ],
  },
  {
    slug: "law-firm-digital-transformation",
    heroImage: "/assets/cs-lawfirm_08e43aac.jpg",
    category: "Marketing Systems",
    title: "Regional Law Firm: From Invisible to 1,000x More Website Traffic",
    client: "Regional Law Firm",
    industry: "Legal Services",
    timeline: "8 months",
    investment: "Full Digital Transformation Engagement",
    metric: "1,000x",
    metricLabel: "More Website Traffic",
    tagline: "How a complete digital overhaul turned a bare-bones website into a lead generation machine that clients trusted on sight.",
    before: "The firm had a dated, bare-bones website that ranked for almost nothing and generated zero inbound leads. All new clients came through referrals. The site had no SEO strategy, no content, and a design that undermined the firm's credibility before a potential client ever read a word. Phone calls were untracked, ad spend was zero, and the firm had no visibility into where any client had come from.",
    after: "A complete digital transformation: new website with trust-first design, an SEO content strategy generating consistent organic traffic, call tracking and recording for quality assurance, Facebook and Google ad campaigns generating qualified leads, and a CRM pipeline giving the firm full visibility into every prospect from first click to signed retainer.",
    results: [
      "Website traffic increased by over 1,000x from baseline",
      "Inbound leads generated consistently through organic and paid channels",
      "Phone call tracking and recording implemented for quality assurance",
      "Facebook and Google ad campaigns launched and optimized",
      "Website redesign increased trust and conversion rate significantly",
      "Firm no longer 100% dependent on referrals for new business",
    ],
    roi: "The firm went from zero digital revenue to a consistent inbound pipeline within the engagement period. The combination of organic SEO, paid advertising, and a credibility-first website design fundamentally changed how the firm acquired clients.",
    lesson: "For professional services firms, the website is not a brochure. It is the first impression, the credibility signal, and the conversion tool all in one. A law firm with a bad website is telling potential clients something about how they handle details. A great website tells the opposite story before a word is spoken.",
    challenge: `The firm had built a strong reputation through years of excellent work and referrals. But referrals have a ceiling, and the firm had hit it.

The website they had was technically functional but communicated nothing about the firm's expertise, personality, or track record. It looked like it had been built in 2009 and never touched since. For a firm asking clients to trust them with serious legal matters, the disconnect between their actual quality and their digital presence was costing them business every single day.

Beyond the website, the firm had no visibility into their marketing at all. They did not know how many people were calling, where those calls were coming from, or what happened to leads that did not immediately convert. There was no way to improve what could not be measured.

The goal was to build a complete digital infrastructure that matched the firm's actual quality, generated consistent inbound leads, and gave leadership the data they needed to make smart decisions about where to invest.`,
    approach: [
      "Website redesign with trust-first architecture: We rebuilt the website from the ground up with a design language that communicated authority, competence, and approachability. Attorney profiles, practice area pages, and client-facing content were all rewritten to speak to the specific concerns of potential clients.",
      "SEO content strategy: We identified the specific questions potential clients were searching for and built a content library of articles, guides, and FAQs that answered those questions while positioning the firm as the authoritative local source. This drove the majority of the traffic increase.",
      "Call tracking and recording: We implemented a call tracking system that assigned unique phone numbers to each marketing channel, giving the firm visibility into exactly which campaigns were generating calls. Recordings were used for quality assurance and staff training.",
      "Google Ads campaigns: We built and managed search campaigns targeting high-intent keywords for the firm's primary practice areas, capturing prospects actively searching for legal help in the firm's market.",
      "Facebook Ads campaigns: We ran awareness and retargeting campaigns to reach potential clients earlier in their decision process, building familiarity with the firm before they were ready to call.",
      "CRM and lead pipeline: We implemented a CRM to track every lead from first contact through to signed retainer, giving the firm full visibility into their pipeline and conversion rates for the first time.",
    ],
    servicesUsed: ["Website Development", "Growth Systems", "AI & Automation", "Strategic Consulting"],
    quote: {
      text: "We had no idea how much business we were losing simply because people could not find us or did not trust what they saw when they did. The transformation was not just in traffic numbers. It changed how we think about our practice and how we present ourselves to the world.",
      attribution: "Managing Partner, Regional Law Firm",
    },
    detailResults: [
      { label: "Traffic Increase", value: "1,000x from baseline" },
      { label: "Lead Channels", value: "Organic + Paid + Referral" },
      { label: "Call Tracking", value: "Fully implemented" },
      { label: "Ad Platforms", value: "Google + Facebook" },
      { label: "Timeline", value: "8 months" },
      { label: "Referral Dependency", value: "Eliminated" },
    ],
  },
  {
    slug: "hvac-ai-receptionist",
    heroImage: "/assets/cs-hvac_051a98f5.jpg",
    category: "AI",
    title: "AI Receptionist for Regional HVAC Company",
    client: "Regional HVAC Company",
    industry: "Home Services",
    timeline: "3 weeks",
    investment: "One-time setup + monthly retainer",
    metric: "80%",
    metricLabel: "Fewer Missed Calls",
    tagline: "How a 3-week AI implementation recovered $8,000 per month in missed revenue and freed 15 staff hours every week.",
    before: "Missing 30-40% of inbound calls during peak season. Staff spending 2+ hours daily on call routing and basic Q&A. Approximately $8,000 per month in missed revenue from unanswered calls. Customers calling competitors when calls went unanswered.",
    after: "24/7 AI receptionist handles all inbound calls, answers FAQs, books appointments, and routes urgent calls to the right technician. Staff freed from phone duty entirely. No call goes unanswered regardless of time of day or season.",
    results: [
      "80% reduction in missed calls",
      "3x more appointments booked after hours",
      "Staff reclaimed 15+ hours per week",
      "$8,000+ per month in recovered revenue",
      "24/7 coverage with zero additional staffing cost",
      "Customer satisfaction improved from faster response",
    ],
    roi: "Investment recovered within the first month from previously missed bookings alone. Ongoing monthly value far exceeds the retainer cost.",
    lesson: "AI receptionists deliver the fastest ROI in service businesses where every missed call is a missed sale. Customization to your specific services and FAQs is what separates results from disappointment. Generic AI fails. Trained, business-specific AI transforms operations.",
    challenge: `For an HVAC company, the phone is the business. Every unanswered call is a potential customer who called a competitor instead.

During peak season, the volume of inbound calls exceeded what the office staff could handle. Calls went to voicemail. Customers hung up. Emergency service requests got lost. The owner knew the problem was costing money but had no way to quantify it until we ran the numbers together.

The math was stark: at an average job value of $400 and a 30% miss rate during peak months, the company was leaving roughly $8,000 per month on the table. Not from bad service. Not from pricing. From simply not answering the phone.

The challenge was finding a solution that could handle the volume, answer questions accurately, book appointments correctly, and escalate genuine emergencies without adding headcount or requiring the owner to manage a complex system.`,
    approach: [
      "Call flow audit: We mapped every type of inbound call the company received, categorized by intent, and identified which could be handled by AI and which required a human.",
      "AI receptionist configuration: We built and trained a custom AI receptionist on the company's services, pricing, service areas, FAQs, and scheduling system. The AI could answer specific questions about HVAC brands, service types, and typical costs.",
      "Appointment booking integration: We connected the AI directly to the company's scheduling system so appointments could be booked in real time without staff involvement.",
      "Escalation protocols: We defined clear rules for when the AI would transfer to a live person, including emergency calls, complex technical questions, and upset customers.",
      "After-hours coverage: The AI handled all calls outside business hours, capturing leads and booking appointments that would previously have been lost entirely.",
      "Monitoring and optimization: We reviewed call recordings weekly for the first month to identify gaps in the AI's knowledge and continuously improve its responses.",
    ],
    servicesUsed: ["AI & Automation", "Workflow Design"],
    quote: {
      text: "I used to dread peak season because I knew we were missing calls and losing jobs. Now the phone handles itself. We are booking more work than ever and my team is actually focused on the work instead of the phone.",
      attribution: "Owner, Regional HVAC Company",
    },
    detailResults: [
      { label: "Missed Calls Reduced", value: "80%" },
      { label: "After-Hours Bookings", value: "3x increase" },
      { label: "Staff Hours Recovered", value: "15+ per week" },
      { label: "Monthly Revenue Recovered", value: "$8,000+" },
      { label: "Implementation Time", value: "3 weeks" },
      { label: "Coverage", value: "24/7/365" },
    ],
  },
  {
    slug: "b2b-crm-automation",
    heroImage: "/assets/cs-retail_0b276400.jpg",
    category: "Automation",
    title: "CRM Automation for B2B Consulting Firm",
    client: "B2B Consulting Firm",
    industry: "Professional Services",
    timeline: "4 weeks",
    investment: "Project-based engagement",
    metric: "28%",
    metricLabel: "Higher Close Rate",
    tagline: "How fixing the lead follow-up process before automating it added $40,000 in annual revenue within 60 days.",
    before: "Leads falling through the cracks after trade shows and referrals. Manual data entry consuming 15 hours per week. No visibility into pipeline stage or deal value. Follow-up inconsistent and dependent on individual memory. Deals lost not because of bad proposals but because of slow or absent follow-up.",
    after: "All leads automatically captured, scored, and routed. Personalized follow-up sequences trigger within 5 minutes of inquiry. Real-time pipeline dashboard visible to the entire team. No lead falls through the cracks regardless of volume or team capacity.",
    results: [
      "15 hours saved per week on manual data entry",
      "Lead response time cut from 24 hours to 5 minutes",
      "Pipeline visibility increased to 100%",
      "Close rate improved by 28% within 60 days",
      "$40,000+ in additional annual revenue from improved conversion",
      "Zero leads lost to follow-up failure",
    ],
    roi: "The time savings alone paid for the engagement in under 6 weeks. The improved close rate added $40,000+ in annual revenue within the first 60 days of the new system going live.",
    lesson: "CRM automation fails when the underlying process is broken. We always map and fix the process before automating it. Automating a broken process just breaks it faster. The 28% improvement in close rate came not just from faster follow-up but from a better-designed follow-up sequence that we built before we automated it.",
    challenge: `The firm was generating leads. That was not the problem.

The problem was what happened to those leads after they came in. Trade show contacts sat in a spreadsheet for days before anyone followed up. Referrals got a quick call and then nothing. Proposals went out and then the silence was deafening because no one had a system for following up after the proposal.

The owner knew deals were being lost. He just did not know how many or at which stage. Without visibility into the pipeline, every month felt like a guessing game. Revenue was inconsistent not because the market was inconsistent but because the follow-up was.

The goal was to build a system that ensured every lead got a fast, personalized, consistent follow-up regardless of how busy the team was, and to give leadership the visibility to see exactly where deals were being won and lost.`,
    approach: [
      "Process mapping before automation: We spent the first week mapping the existing lead handling process in detail, identifying every point where leads were falling through and why. This step is non-negotiable. Automating a broken process makes it worse.",
      "CRM selection and configuration: We selected and configured a CRM that matched the firm's workflow rather than forcing the team to adapt to the tool. Custom fields, pipeline stages, and views were built around how the firm actually sold.",
      "Automated lead capture: We connected all lead sources (website, trade show badge scans, referral intake forms) to the CRM so every new lead was captured automatically with full context.",
      "Follow-up sequence design: We wrote and built personalized follow-up sequences for each lead source and stage, ensuring every prospect received the right message at the right time without manual intervention.",
      "Pipeline dashboard: We built a real-time dashboard giving leadership visibility into lead volume, pipeline value, stage conversion rates, and individual rep performance.",
      "Team training and adoption: We ran training sessions to ensure the team understood the new system and saw it as a tool that helped them rather than a surveillance mechanism.",
    ],
    servicesUsed: ["AI & Automation", "Workflow Design", "Growth Systems"],
    quote: {
      text: "We were losing deals we should have won simply because we were slow to follow up or forgot entirely. The system fixed that completely. Our close rate went up almost immediately and we finally have visibility into what is actually happening in our pipeline.",
      attribution: "Managing Director, B2B Consulting Firm",
    },
    detailResults: [
      { label: "Close Rate Improvement", value: "28%" },
      { label: "Response Time", value: "24 hrs to 5 min" },
      { label: "Hours Saved Weekly", value: "15" },
      { label: "Additional Annual Revenue", value: "$40,000+" },
      { label: "Pipeline Visibility", value: "100%" },
      { label: "Implementation Time", value: "4 weeks" },
    ],
  },
  {
    slug: "community-development-platform",
    heroImage: "/assets/cs-nonprofit_056b8f1d.jpg",
    category: "Software",
    title: "Community Development Platform for Economic Development Org",
    client: "Economic Development Organization",
    industry: "Nonprofit / Economic Development",
    timeline: "10 weeks",
    investment: "Custom development project",
    metric: "70%",
    metricLabel: "Less Reporting Time",
    tagline: "How custom software connected 12 organizations, saved 200+ staff hours per year, and enabled $450,000 in grant renewals.",
    before: "12 organizations sharing data through email chains and spreadsheets. Grant reporting took 3 days per quarter. No way to track program outcomes in real time. Stakeholders had no visibility into collective impact. Coordination happened through meetings and manual follow-up.",
    after: "Single platform connecting all 12 organizations with role-based access. Automated grant reports generated in minutes. Real-time outcome dashboards for each stakeholder group. Coordination happens through the platform rather than through email and meetings.",
    results: [
      "12+ organizations connected on one platform",
      "Stakeholder engagement increased by 3x",
      "Grant reporting time reduced by 70%",
      "Program outcomes tracked in real time",
      "200+ staff hours saved per year on reporting",
      "$450,000 in grant renewals enabled by better outcome data",
    ],
    roi: "Saved the organization an estimated 200+ staff hours per year on reporting alone. Enabled successful renewal of two major grants totaling $450,000 by providing the outcome data funders required.",
    lesson: "Community platforms succeed when built around the actual workflows of each stakeholder group. Generic tools fail because they force organizations to change how they work. Custom software lets the software adapt to the organization, not the other way around. The investment in understanding each stakeholder's workflow before writing a line of code is what made this project succeed.",
    challenge: `Twelve organizations were working toward a shared mission but operating in silos.

Data lived in spreadsheets. Updates happened through email chains. When a funder asked for a report on collective impact, staff spent three days manually pulling data from multiple sources, reconciling discrepancies, and formatting it into something presentable. And even then, the data was already weeks old.

The deeper problem was that without real-time visibility into outcomes, the organizations could not learn from each other, could not identify what was working, and could not make the case to funders that the collective effort was producing results.

The goal was to build a platform that made coordination effortless, made reporting automatic, and made the collective impact of all twelve organizations visible in real time to every stakeholder who needed to see it.`,
    approach: [
      "Stakeholder discovery: We spent two weeks interviewing representatives from all 12 organizations to understand their workflows, data needs, and pain points. This was the most important phase of the project.",
      "Data architecture design: We designed a unified data model that could accommodate the different program types, outcome metrics, and reporting requirements of all 12 organizations without forcing any of them to change how they measured success.",
      "Role-based access system: We built a permission system that gave each organization visibility into their own data and the collective aggregate while protecting sensitive information appropriately.",
      "Automated reporting engine: We built a reporting module that could generate grant-ready reports in minutes by pulling from the live database, eliminating the quarterly manual reporting process entirely.",
      "Real-time dashboards: We designed stakeholder-specific dashboards that gave funders, board members, and program staff the exact view of collective impact they needed without requiring any data manipulation.",
      "Training and adoption: We ran onboarding sessions for all 12 organizations and provided ongoing support during the first 90 days to ensure full adoption.",
    ],
    servicesUsed: ["Custom Apps", "Workflow Design", "Strategic Consulting"],
    quote: {
      text: "Before this platform, we were spending more time reporting on our work than doing it. Now the reporting happens automatically and we can actually focus on the mission. The funders love it because they can see the impact in real time.",
      attribution: "Executive Director, Economic Development Organization",
    },
    detailResults: [
      { label: "Organizations Connected", value: "12+" },
      { label: "Reporting Time Reduced", value: "70%" },
      { label: "Staff Hours Saved", value: "200+ per year" },
      { label: "Grant Renewals Enabled", value: "$450,000" },
      { label: "Stakeholder Engagement", value: "3x increase" },
      { label: "Implementation Time", value: "10 weeks" },
    ],
  },
  {
    slug: "creative-agency-operations",
    heroImage: "/assets/cs-social_72e4e0d6.jpg",
    category: "Operations",
    title: "Operational Overhaul for Fast-Growing Creative Agency",
    client: "Creative Agency",
    industry: "Creative Services",
    timeline: "6 weeks",
    investment: "Consulting + implementation retainer",
    metric: "35%",
    metricLabel: "Faster Delivery",
    tagline: "How documented systems and clear accountability turned a chaotic agency into one the owner could step away from.",
    before: "Projects delivered late 40% of the time. No documented processes for onboarding, production, or delivery. Team unclear on responsibilities. Owner unable to step away without things breaking. No visibility into profitability by client.",
    after: "Documented SOPs for every key process. Clear ownership and accountability for each stage. Project management system implemented and team trained. Owner working on the business, not in it. Late delivery rate dropped from 40% to under 5%.",
    results: [
      "Project delivery time reduced by 35%",
      "Team productivity increased by 40%",
      "Late delivery rate dropped from 40% to under 5%",
      "Owner reclaimed 12+ hours per week",
      "Two new client relationships worth $60,000 generated from reclaimed time",
      "Profitability visibility by client established for the first time",
    ],
    roi: "The owner's reclaimed time alone generated two new client relationships worth $60,000 in new contracts within 90 days of the operational overhaul.",
    lesson: "Most operational problems are process problems, not people problems. When you give people clear systems and accountability structures, performance transforms. The team was capable all along. They just needed the right structure. The owner's instinct to hire more people was the wrong solution. The right solution was to fix the system they already had.",
    challenge: `The agency was growing. That was the good news. The bad news was that growth was making everything worse.

As client volume increased, the cracks in the operation became craters. Projects were late because no one was clear on who was responsible for what. The owner was the de facto project manager for every engagement, which meant nothing moved without her involvement. She was working 60-hour weeks and the business still felt like it was running her rather than the other way around.

The team was talented. That was not the issue. The issue was that talent without structure produces inconsistent results. And inconsistent results in a creative agency means late projects, frustrated clients, and an owner who cannot sleep.

The goal was to build the operational infrastructure that would let the agency scale without the owner becoming the bottleneck for every decision.`,
    approach: [
      "Process audit: We spent the first week shadowing the team, documenting every step of how projects moved from sale to delivery, and identifying every point where things broke down or got stuck.",
      "SOP development: We wrote clear, step-by-step standard operating procedures for every key process: client onboarding, creative briefing, production workflow, revision handling, and delivery. Each SOP included who was responsible, what the output looked like, and what happened next.",
      "Project management system: We selected and configured a project management tool that matched the agency's workflow. Every active project was migrated into the system with clear milestones, owners, and deadlines.",
      "Accountability structure: We defined clear ownership for each stage of every project type, eliminating the ambiguity that was causing things to fall through the cracks.",
      "Profitability tracking: We built a simple system for tracking time and cost by client, giving the owner visibility into which clients were profitable and which were not for the first time.",
      "Team training: We ran training sessions to ensure every team member understood the new systems, why they existed, and how to use them. Adoption was the difference between a system that worked and one that collected dust.",
    ],
    servicesUsed: ["Workflow Design", "Strategic Consulting"],
    quote: {
      text: "I went from working in my business every hour of every day to actually being able to step away for a weekend without everything falling apart. The systems we built gave my team the clarity they needed to do their best work without me being involved in every decision.",
      attribution: "Owner, Creative Agency",
    },
    detailResults: [
      { label: "Delivery Speed", value: "35% faster" },
      { label: "Late Delivery Rate", value: "40% to under 5%" },
      { label: "Team Productivity", value: "+40%" },
      { label: "Owner Hours Reclaimed", value: "12+ per week" },
      { label: "New Revenue from Reclaimed Time", value: "$60,000" },
      { label: "Implementation Time", value: "6 weeks" },
    ],
  },
  {
    slug: "consulting-firm-lead-generation",
    heroImage: "/assets/cs-construction_653c1b06.jpg",
    category: "Marketing Systems",
    title: "Lead Generation System for Referral-Dependent Consulting Firm",
    client: "Business Consulting Firm",
    industry: "Business Consulting",
    timeline: "8 weeks",
    investment: "Strategy + build + 90-day optimization",
    metric: "3x",
    metricLabel: "More Qualified Leads",
    tagline: "How building an inbound system alongside referrals gave a consulting firm predictable revenue and the freedom to be selective.",
    before: "100% dependent on referrals for new business. Revenue unpredictable month to month. No inbound leads. No digital presence generating inquiries. Growth capped by the owner's personal network. Every slow month felt like a crisis.",
    after: "Full inbound lead generation system: SEO content strategy, lead capture funnels, automated nurture sequences, and a CRM pipeline. First inbound leads within 30 days of launch. Predictable monthly lead flow established within 90 days.",
    results: [
      "3x more qualified leads within 90 days",
      "First inbound lead within 30 days of launch",
      "Cost per lead 60% lower than paid advertising",
      "Predictable monthly lead flow established",
      "System paid for itself 4x over in the first 90 days",
      "Referrals now supplement inbound rather than being the only source",
    ],
    roi: "The system generated enough new business in the first 90 days to pay for itself 4x over. Referrals now supplement a predictable inbound pipeline rather than being the only source of revenue.",
    lesson: "Referral-dependent businesses need a parallel inbound system, not to replace referrals, but to reduce dependence on them. The goal is optionality. When you have inbound leads, you can be selective about which referrals you take. That selectivity improves the quality of your client base and your profitability.",
    challenge: `The firm was excellent at what they did. Their clients loved them. Referrals came in regularly.

But referrals are not a growth strategy. They are a byproduct of good work. And when the referral pipeline slowed down, as it inevitably did, the firm had nothing to fall back on. Revenue became unpredictable. The owner spent too much time networking and not enough time doing the work she was best at.

The ceiling on referral-based growth is the size of your personal network. The firm had hit that ceiling.

The goal was to build an inbound system that generated qualified leads consistently, independent of any individual's network, and to do it in a way that positioned the firm as a thought leader in their space rather than just another consultant looking for work.`,
    approach: [
      "Ideal client profile: We started by defining exactly who the best clients were, what problems they had, and how they searched for solutions. This informed every subsequent decision.",
      "Content strategy: We identified the specific questions ideal clients were searching for and built a content plan that answered those questions while demonstrating the firm's expertise. Content was the engine of the entire system.",
      "SEO implementation: We optimized the firm's website for search and published the content library over the first 60 days, building organic visibility that compounded over time.",
      "Lead capture funnels: We built landing pages and lead magnets that converted website visitors into identifiable leads with contact information and context about their situation.",
      "Automated nurture sequences: We built email sequences that kept the firm top of mind for leads who were not ready to engage immediately, converting them over time without manual follow-up.",
      "CRM pipeline: We connected all lead sources to a CRM so the firm had full visibility into their inbound pipeline and could track every lead from first contact to signed contract.",
    ],
    servicesUsed: ["Growth Systems", "AI & Automation", "Website Development"],
    quote: {
      text: "I used to feel anxious every time a slow month hit because I had no way to generate leads other than calling people I knew. Now I have a system that brings in qualified leads every month whether I am networking or not. That peace of mind alone was worth the investment.",
      attribution: "Principal, Business Consulting Firm",
    },
    detailResults: [
      { label: "Lead Volume", value: "3x in 90 days" },
      { label: "Time to First Inbound Lead", value: "30 days" },
      { label: "Cost Per Lead", value: "60% below paid ads" },
      { label: "ROI in 90 Days", value: "4x investment" },
      { label: "Lead Predictability", value: "Consistent monthly flow" },
      { label: "Implementation Time", value: "8 weeks" },
    ],
  },
  {
    slug: "law-firm-ai-knowledge-base",
    heroImage: "/assets/cs-healthcare_edd3c73a.jpg",
    category: "AI",
    title: "Internal AI Knowledge Base for Regional Law Firm",
    client: "Regional Law Firm",
    industry: "Legal Services",
    timeline: "5 weeks",
    investment: "Setup + ongoing maintenance",
    metric: "60%",
    metricLabel: "Research Time Saved",
    tagline: "How a private AI trained on 5 years of firm documents freed 20 senior attorney hours per month and cut onboarding time in half.",
    before: "Junior associates spending 3-4 hours per day searching for precedents, procedures, and answers that senior attorneys already knew. Senior attorney time consumed by basic questions. Institutional knowledge locked in individual heads with no way to transfer it systematically.",
    after: "Secure, private AI knowledge base trained on 5+ years of firm documents, case notes, and procedures. Accessible to all staff through a simple chat interface integrated into their existing tools. Junior staff get answers in seconds. Senior attorneys focus on complex work.",
    results: [
      "Junior staff research time reduced by 60%",
      "Senior attorney interruptions reduced by 50%",
      "Consistent application of firm procedures across all staff",
      "Onboarding time for new associates cut in half",
      "20 senior attorney hours per month freed for billable work",
      "$15,000+ in billable time redirected to client work monthly",
    ],
    roi: "Freed approximately 20 senior attorney hours per month, equivalent to $15,000+ in billable time redirected to client work rather than answering internal questions.",
    lesson: "AI knowledge bases deliver the most value when built on high-quality, well-organized institutional data. The first step is always organizing what you already have. Garbage in, garbage out. The firms that get the most from AI are the ones that treat their internal knowledge as an asset worth organizing before they try to automate access to it.",
    challenge: `Every law firm has the same problem: the knowledge that makes the firm valuable lives in the heads of the most senior people.

Junior associates spend hours searching for answers that a senior partner could provide in 30 seconds. But that senior partner has 40 other things to do. So the junior associate searches longer, finds a partial answer, and either makes a mistake or interrupts the senior partner anyway.

The firm had five years of documents, case notes, procedures, and institutional knowledge sitting in folders that no one could search effectively. The knowledge existed. It was just inaccessible.

The goal was to make that knowledge instantly accessible to every member of the firm through a private, secure AI that could answer questions, surface relevant precedents, and guide junior staff through procedures without requiring senior attorney involvement.`,
    approach: [
      "Knowledge audit: We inventoried all existing firm documents, case notes, procedures, and training materials to understand what existed and what needed to be organized before it could be used to train the AI.",
      "Data organization: We spent two weeks organizing and cleaning the firm's document library, creating consistent naming conventions, removing outdated materials, and structuring the knowledge base for optimal AI retrieval.",
      "Private AI deployment: We deployed a private, secure AI system that could only be accessed by firm staff and that stored all data within the firm's own infrastructure, addressing the confidentiality concerns that are non-negotiable in legal practice.",
      "Training and fine-tuning: We trained the AI on the firm's specific documents, tested it extensively against real questions that junior staff commonly asked, and refined its responses until they were consistently accurate and useful.",
      "Integration: We integrated the AI into the firm's existing tools so staff could access it without switching between applications.",
      "Ongoing maintenance: We established a process for updating the AI as new documents, procedures, and case outcomes were added to the firm's knowledge base.",
    ],
    servicesUsed: ["AI & Automation", "Workflow Design", "Custom Apps"],
    quote: {
      text: "The amount of time my junior associates were spending searching for things I already knew was staggering once we actually measured it. The AI knowledge base solved that problem completely. They get answers in seconds, I get my time back, and the quality of their work has improved because they are working from accurate information.",
      attribution: "Senior Partner, Regional Law Firm",
    },
    detailResults: [
      { label: "Research Time Reduced", value: "60%" },
      { label: "Senior Attorney Interruptions", value: "50% fewer" },
      { label: "Monthly Billable Hours Recovered", value: "20+" },
      { label: "Monthly Value Recovered", value: "$15,000+" },
      { label: "Onboarding Time", value: "Cut in half" },
      { label: "Implementation Time", value: "5 weeks" },
    ],
  },
  {
    slug: "enrollment-focused-digital-campaign-professional-education",
    category: "Marketing Systems",
    title: "Enrollment-Focused Digital Campaign for Professional Education Program",
    client: "Professional Education Program",
    industry: "Higher Education",
    timeline: "One campaign cycle",
    investment: "Media Planning + Campaign Management",
    metric: "3x",
    metricLabel: "More Qualified Leads",
    tagline: "How a multi-channel digital advertising campaign drove a 3x increase in qualified inquiries and reduced cost-per-lead by 28 percent for a professional education program in a competitive market.",
    before: "A professional education program was competing in a crowded market with flat enrollment numbers and no clear attribution between advertising spend and application volume. Campaigns were running across channels without a unified strategy, and there was no way to measure what was actually driving inquiries.",
    after: "A fully integrated multi-channel campaign built around audience research and brand messaging development. Media was planned and purchased across Google Search, Meta, and LinkedIn with monthly performance reporting tied directly to application volume. Every dollar of spend was tracked to outcomes.",
    results: [
      "3x increase in qualified inquiries within the first campaign cycle",
      "28 percent reduction in cost-per-lead",
      "Unified brand messaging across all channels",
      "Clear attribution connecting advertising spend to application volume",
      "Monthly reporting tied directly to enrollment outcomes",
    ],
    roi: "The campaign delivered a 3x increase in qualified inquiries while reducing cost-per-lead by 28 percent, giving the program significantly more enrollment pipeline for the same media investment.",
    lesson: "Higher education marketing fails when it looks like every other institution's campaign. The programs that win in competitive markets are the ones that lead with a distinct brand message, target the right audience with precision, and measure everything against enrollment outcomes rather than vanity metrics.",
    challenge: `Professional education programs face a unique challenge: the people they are trying to reach are working professionals who are already busy, skeptical of generic advertising, and evaluating multiple options simultaneously.

This program had the right curriculum and outcomes but was losing prospective students to competitors with stronger digital presence and more targeted messaging. The advertising budget was being spent, but there was no way to connect that spend to the applications that actually mattered.

The goal was to build a campaign architecture that could reach working professionals at the right moment, deliver a compelling and differentiated message, and track every inquiry back to a specific channel and ad.`,
    approach: [
      "Audience research: We built detailed profiles of the program's ideal prospective students, including the platforms they use, the questions they are asking, and the objections that prevent them from applying.",
      "Brand messaging development: We developed a clear, differentiated value proposition that separated this program from competitors and spoke directly to the career outcomes prospective students care about.",
      "Media planning: We built a multi-channel media plan across Google Search, Meta, and LinkedIn, allocating budget based on where the target audience was most reachable and most likely to convert.",
      "Campaign execution: We launched and managed campaigns across all three channels, continuously optimizing based on performance data to improve cost-per-lead and inquiry quality.",
      "Attribution and reporting: We built a monthly reporting framework that connected advertising spend directly to application volume, giving program leadership clear visibility into what was working.",
    ],
    servicesUsed: ["Growth Systems", "Strategic Consulting"],
    quote: {
      text: "We had been running ads for years without knowing which ones were actually driving applications. The campaign gave us a clear picture of what was working and delivered more qualified inquiries than we had seen in any previous cycle.",
      attribution: "Program Director, Professional Education Program",
    },
    detailResults: [
      { label: "Qualified Inquiries", value: "3x increase" },
      { label: "Cost-Per-Lead Reduction", value: "28%" },
      { label: "Channels Managed", value: "Google, Meta, LinkedIn" },
      { label: "Reporting Cadence", value: "Monthly" },
    ],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return caseStudies.find((cs) => cs.slug === slug);
}

export const categories = ["All", "Operations", "AI", "Automation", "Software", "Marketing Systems"];
