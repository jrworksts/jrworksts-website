import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Handshake, Loader2, Mail, Phone, ScanSearch, Send, UsersRound } from "lucide-react";
import { useSearch } from "wouter";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero } from "@/components/PublicPageSections";
import { credentials, inquiryTypes, type InquiryType } from "@/data/publicAgency";
import { useFadeUp } from "@/hooks/useFadeUp";
import { trpc } from "@/lib/trpc";
import { useSpamTrap } from "@/components/SpamTrap";

const requestOrder: InquiryType[] = ["capabilities", "briefing", "accessibility", "project", "teaming"];
const requestIcons = { capabilities: FileText, briefing: UsersRound, accessibility: ScanSearch, project: Send, teaming: Handshake };
const organizationOptions = ["Federal agency", "State agency", "Local government", "Higher education", "Workforce or public program", "Destination or place-based organization", "Nonprofit or economic-development organization", "Prime contractor or technical partner", "Hospitality or public-facing service", "Other"];
const workstreamOptions = ["Strategic communications or campaign delivery", "Web, software, or digital modernization", "Digital accessibility or document remediation", "Research, data, or performance insights", "Program engagement, facilitation, or training", "Place, visitor, or community experience", "Multiple workstreams", "Other or still defining"];
const timingOptions = ["Active solicitation or immediate need", "Planning within 30 days", "Planning within 60 to 90 days", "Planning later this year", "Market research or capability review"];

function isWorkstream(value: string | null): value is (typeof workstreamOptions)[number] {
  return value !== null && workstreamOptions.includes(value as (typeof workstreamOptions)[number]);
}

function isInquiryType(value: string | null): value is InquiryType {
  return value !== null && requestOrder.includes(value as InquiryType);
}

export default function Contact() {
  const pageRef = useFadeUp();
  const search = useSearch();
  const requestedType = useMemo(() => new URLSearchParams(search).get("request"), [search]);
  const requestedWorkstream = useMemo(() => new URLSearchParams(search).get("workstream"), [search]);
  const [requestType, setRequestType] = useState<InquiryType>(isInquiryType(requestedType) ? requestedType : "project");
  const [submitted, setSubmitted] = useState(false);
  const { spamFields, trap } = useSpamTrap();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", organization: "", organizationType: "", email: "", phone: "", website: "", procurementReference: "", workstream: isWorkstream(requestedWorkstream) ? requestedWorkstream : "", timing: "", message: "" });

  useEffect(() => {
    if (isInquiryType(requestedType)) setRequestType(requestedType);
  }, [requestedType]);

  useEffect(() => {
    if (isWorkstream(requestedWorkstream)) setForm((current) => ({ ...current, workstream: requestedWorkstream }));
  }, [requestedWorkstream]);

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => { setSubmitted(true); setErrorMessage(null); },
    onError: (error) => setErrorMessage(error.message || "We could not send your request. Please try again or email us directly."),
  });

  const inputClass = "w-full rounded-sm border border-[#8F887D] bg-white px-4 py-3 text-sm text-[#111111] placeholder:text-[#958F86] transition-colors focus:border-[#8D5A0B] focus:outline-none focus:ring-2 focus:ring-[#E8AE2D]/35 disabled:cursor-not-allowed disabled:opacity-60";
  const labelClass = "mb-2 block font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#4D4841]";
  const selectedRequest = inquiryTypes[requestType];
  const isLoading = submitContact.isPending;

  function updateField(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    submitContact.mutate({ requestType, ...form, ...spamFields });
  }

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Contact and Capability Briefing | JRWorks Technical Solutions"
        description="Request a JRWorks capabilities statement, schedule a capability briefing, request an accessibility review, discuss a digital project, or explore teaming opportunities."
        canonical="/contact"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero eyebrow="Contact and Briefing" title={<>Start with the request that <span className="text-gold-gradient">fits the work.</span></>} description="Choose a capabilities, briefing, accessibility, project, or teaming path. Tell us what you are evaluating, and we will route the conversation to the appropriate agency lead." />

        <section className="bg-[#F7F5F0] py-14 sm:py-16"><div className="container"><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5" role="group" aria-label="Select your inquiry type">{requestOrder.map((type) => { const Icon = requestIcons[type]; const selected = type === requestType; return <button type="button" key={type} onClick={() => { setRequestType(type); setSubmitted(false); setErrorMessage(null); }} aria-pressed={selected} className={`text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D] ${selected ? "border border-[#E8AE2D] bg-[#111111] text-white shadow-lg" : "border border-[#E5E0D7] bg-white text-[#111111] hover:border-[#E8AE2D]/60"}`}><span className="block p-5"><Icon size={21} strokeWidth={1.6} className={selected ? "text-[#E8AE2D]" : "text-[#C88715]"} aria-hidden="true" /><span className="mt-5 block font-['Montserrat'] text-sm font-black tracking-tight">{inquiryTypes[type].shortLabel}</span><span className={`mt-2 block text-xs leading-relaxed ${selected ? "text-white/60" : "text-[#756F66]"}`}>{inquiryTypes[type].description}</span></span></button>})}</div></div></section>

        <section className="bg-white py-20 sm:py-24"><div className="container"><div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr]">
          <aside className="fade-up">
            <p className="eyebrow-rule mb-5">Your request</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111]">{selectedRequest.label}</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">{selectedRequest.description}</p>
            <div className="mt-9 border-t border-[#E5E0D7] pt-7"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/45">What to expect</p><ol className="mt-5 space-y-4">{["We review your inquiry and the context you provide.", "We respond within one business day.", "We recommend the appropriate next step, briefing, or information exchange.", "If the opportunity is a fit, we align scope, delivery path, and timing."].map((item, index) => <li key={item} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E8AE2D]/40 font-['Montserrat'] text-[10px] font-bold text-[#C88715]">0{index + 1}</span><span className="pt-0.5 text-sm leading-relaxed text-[#635F58]">{item}</span></li>)}</ol></div>
            <address className="mt-9 border-t border-[#E5E0D7] pt-7 not-italic"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.15em] text-[#111111]/45">Direct contact</p><a className="mt-4 flex items-center gap-2 text-sm text-[#3D3934] hover:text-[#C88715]" href={`mailto:${credentials.email}`}><Mail size={15} className="text-[#C88715]" aria-hidden="true" />{credentials.email}</a><a className="mt-3 flex items-center gap-2 text-sm text-[#3D3934] hover:text-[#C88715]" href="tel:+17573038058"><Phone size={15} className="text-[#C88715]" aria-hidden="true" />{credentials.phone}</a></address>
          </aside>

          <div className="fade-up" style={{ transitionDelay: "100ms" }}>
            {submitted ? <div className="border border-[#E8AE2D]/35 bg-[#FFF9E9] p-10 text-center sm:p-14"><CheckCircle2 size={42} className="mx-auto text-[#C88715]" aria-hidden="true" /><h2 className="mt-6 font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111]">Request received.</h2><p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#635F58]">Thank you for contacting JRWorks. We will review your request and respond within one business day.</p><button type="button" onClick={() => { setSubmitted(false); setForm({ name: "", organization: "", organizationType: "", email: "", phone: "", website: "", procurementReference: "", workstream: "", timing: "", message: "" }); }} className="btn-gold mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">Submit another request</button></div> :
              <form onSubmit={submit} className="relative border border-[#E5E0D7] bg-[#F7F5F0] p-6 sm:p-9" noValidate>
                {trap}
                <div className="mb-8 border-l-2 border-[#E8AE2D] bg-white px-5 py-4"><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#C88715]">Selected route</p><p className="mt-2 text-sm font-semibold text-[#111111]">{selectedRequest.label}</p></div>
                {errorMessage && <div role="alert" className="mb-6 flex gap-3 border border-red-200 bg-red-50 p-4 text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" /><p className="text-sm leading-relaxed">{errorMessage}</p></div>}
                <div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="name" className={labelClass}>Name <span aria-hidden="true">*</span></label><input id="name" name="name" autoComplete="name" required value={form.name} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="Your full name" /></div><div><label htmlFor="organization" className={labelClass}>Organization</label><input id="organization" name="organization" autoComplete="organization" value={form.organization} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="Agency, institution, or company" /></div></div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2"><div><label htmlFor="email" className={labelClass}>Email <span aria-hidden="true">*</span></label><input id="email" type="email" name="email" autoComplete="email" required value={form.email} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="name@organization.gov" /></div><div><label htmlFor="phone" className={labelClass}>Phone</label><input id="phone" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="Optional" /></div></div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2"><div><label htmlFor="organizationType" className={labelClass}>Organization Type</label><select id="organizationType" name="organizationType" value={form.organizationType} onChange={updateField} disabled={isLoading} className={inputClass}><option value="">Select organization type</option>{organizationOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></div><div><label htmlFor="workstream" className={labelClass}>Primary Workstream</label><select id="workstream" name="workstream" value={form.workstream} onChange={updateField} disabled={isLoading} className={inputClass}><option value="">Select workstream</option>{workstreamOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></div></div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2"><div><label htmlFor="procurementReference" className={labelClass}>Solicitation, Program, or Requirement Number</label><input id="procurementReference" name="procurementReference" value={form.procurementReference} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="Optional reference" /></div><div><label htmlFor="timing" className={labelClass}>Desired Timing</label><select id="timing" name="timing" value={form.timing} onChange={updateField} disabled={isLoading} className={inputClass}><option value="">Select timing</option>{timingOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></div></div>
                <div className="mt-5"><label htmlFor="website" className={labelClass}>Related Website or Document URL</label><input id="website" name="website" value={form.website} onChange={updateField} disabled={isLoading} className={inputClass} placeholder="Optional URL" /></div>
                <div className="mt-5"><label htmlFor="message" className={labelClass}>What would you like to accomplish? <span aria-hidden="true">*</span></label><textarea id="message" name="message" rows={6} required value={form.message} onChange={updateField} disabled={isLoading} className={`${inputClass} resize-y`} placeholder="Describe the program, workstream, document, user need, procurement context, or teaming opportunity you would like to discuss." /><p className="mt-2 text-xs leading-relaxed text-[#756F66]">For teaming requests, include the opportunity, relevant workstream, platform or clearance requirements if applicable, and timing.</p></div>
                <button type="submit" disabled={isLoading} className="btn-gold mt-7 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">{isLoading ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Sending request</> : <>{selectedRequest.label}<Send size={15} aria-hidden="true" /></>}</button>
                <p className="mt-4 text-center text-xs leading-relaxed text-[#756F66]">We respond within one business day. Your request is routed by inquiry type for the appropriate follow-up.</p>
              </form>}
          </div>
        </div></div></section>
      </main>
      <Footer />
    </div>
  );
}
