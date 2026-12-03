import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, Factory, Globe2, Handshake, Loader2, Network, Search, ShoppingBasket, UsersRound } from "lucide-react";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import { PageHero, SectionHeading } from "@/components/PublicPageSections";
import { useFadeUp } from "@/hooks/useFadeUp";
import { trpc } from "@/lib/trpc";
import { useSpamTrap } from "@/components/SpamTrap";

type InquiryType = "buyer" | "supplier";

type TradeFormValues = {
  company: string;
  contactName: string;
  businessEmail: string;
  phone: string;
  country: string;
  website: string;
  productCommodity: string;
  estimatedQuantity: string;
  specifications: string;
  destinationMarket: string;
  targetDeliveryWindow: string;
  supplyCapacity: string;
  currentExportMarkets: string;
  certifications: string;
  targetMarkets: string;
  additionalInformation: string;
};

const emptyTradeForm: TradeFormValues = {
  company: "",
  contactName: "",
  businessEmail: "",
  phone: "",
  country: "",
  website: "",
  productCommodity: "",
  estimatedQuantity: "",
  specifications: "",
  destinationMarket: "",
  targetDeliveryWindow: "",
  supplyCapacity: "",
  currentExportMarkets: "",
  certifications: "",
  targetMarkets: "",
  additionalInformation: "",
};

const markets = [
  "Agricultural Commodities",
  "Food & Beverage",
  "Seafood",
  "Spices & Ingredients",
  "Packaged & Specialty Foods",
  "Raw Materials",
  "Consumer Products",
  "Industrial & Commercial Products",
];

const services = [
  { title: "Supplier Sourcing", description: "Identify potential producers, exporters, and suppliers capable of meeting commercial buyer requirements.", icon: Search },
  { title: "Buyer Development", description: "Connect international producers and suppliers with potential U.S. buyers, distributors, and commercial partners.", icon: UsersRound },
  { title: "Trade Facilitation", description: "Help establish introductions and coordinate communication between parties as commercial opportunities develop.", icon: Handshake },
  { title: "Market Development", description: "Help businesses explore opportunities to enter new geographic markets and establish new commercial relationships.", icon: Globe2 },
  { title: "Strategic Partnerships", description: "Develop long-term relationships with producers, distributors, importers, exporters, and other trade partners.", icon: Network },
];

const inputClass = "w-full rounded-sm border border-[#8F887D] bg-white px-4 py-3 text-sm text-[#111111] placeholder:text-[#958F86] transition-colors focus:border-[#8D5A0B] focus:outline-none focus:ring-2 focus:ring-[#E8AE2D]/35 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-2 block font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#4D4841]";

function TradeInquiryForm({ inquiryType }: { inquiryType: InquiryType }) {
  const [form, setForm] = useState<TradeFormValues>(emptyTradeForm);
  const { spamFields, trap } = useSpamTrap();
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submitTrade = trpc.trade.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setErrorMessage(null);
    },
    onError: (error) => setErrorMessage(error.message || "We could not submit your request. Please try again or email us directly."),
  });
  const isBuyer = inquiryType === "buyer";
  const title = isBuyer ? "Submit a Sourcing Request" : "Become a Trade Partner";

  function updateField(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    submitTrade.mutate({ inquiryType, ...form, ...spamFields });
  }

  if (submitted) {
    return (
      <div className="border border-[#E8AE2D]/35 bg-[#FFF9E9] p-8 text-center sm:p-10">
        <CheckCircle2 size={42} className="mx-auto text-[#C88715]" aria-hidden="true" />
        <h3 className="mt-5 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">Request received.</h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#635F58]">Thank you for sharing your requirements. We will review the information and follow up about the appropriate next step.</p>
        <button type="button" onClick={() => { setSubmitted(false); setForm(emptyTradeForm); }} className="btn-gold mt-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">Submit another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative border border-[#E5E0D7] bg-[#F7F5F0] p-6 sm:p-9">
      {trap}
      <div className="mb-8 border-l-2 border-[#E8AE2D] bg-white px-5 py-4">
        <p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#C88715]">Global trade inquiry</p>
        <p className="mt-2 text-sm font-semibold text-[#111111]">{isBuyer ? "Buyer sourcing request" : "Supplier partnership inquiry"}</p>
      </div>
      {errorMessage && <div role="alert" className="mb-6 border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700">{errorMessage}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor={`${inquiryType}-company`} className={labelClass}>Company Name <span aria-hidden="true">*</span></label><input id={`${inquiryType}-company`} name="company" autoComplete="organization" required value={form.company} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
        <div><label htmlFor={`${inquiryType}-contact`} className={labelClass}>Contact Name <span aria-hidden="true">*</span></label><input id={`${inquiryType}-contact`} name="contactName" autoComplete="name" required value={form.contactName} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div><label htmlFor={`${inquiryType}-email`} className={labelClass}>Business Email <span aria-hidden="true">*</span></label><input id={`${inquiryType}-email`} name="businessEmail" type="email" autoComplete="email" required value={form.businessEmail} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
        <div><label htmlFor={`${inquiryType}-phone`} className={labelClass}>Phone</label><input id={`${inquiryType}-phone`} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} placeholder="Optional" /></div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div><label htmlFor={`${inquiryType}-country`} className={labelClass}>Country <span aria-hidden="true">*</span></label><input id={`${inquiryType}-country`} name="country" required value={form.country} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
        {!isBuyer && <div><label htmlFor={`${inquiryType}-website`} className={labelClass}>Website</label><input id={`${inquiryType}-website`} name="website" type="url" inputMode="url" value={form.website} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} placeholder="https://" /></div>}
      </div>
      {isBuyer ? (
        <>
          <div className="mt-5"><label htmlFor="buyer-product" className={labelClass}>Product / Commodity <span aria-hidden="true">*</span></label><input id="buyer-product" name="productCommodity" required value={form.productCommodity} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} placeholder="What are you sourcing?" /></div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2"><div><label htmlFor="buyer-quantity" className={labelClass}>Estimated Quantity</label><input id="buyer-quantity" name="estimatedQuantity" value={form.estimatedQuantity} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div><div><label htmlFor="buyer-destination" className={labelClass}>Destination / Market</label><input id="buyer-destination" name="destinationMarket" value={form.destinationMarket} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div></div>
          <div className="mt-5"><label htmlFor="buyer-specifications" className={labelClass}>Specifications</label><textarea id="buyer-specifications" name="specifications" rows={4} value={form.specifications} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} placeholder="Include relevant product, quality, packaging, or regulatory requirements." /></div>
          <div className="mt-5"><label htmlFor="buyer-delivery" className={labelClass}>Target Delivery Window</label><input id="buyer-delivery" name="targetDeliveryWindow" value={form.targetDeliveryWindow} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
        </>
      ) : (
        <>
          <div className="mt-5"><label htmlFor="supplier-products" className={labelClass}>Products <span aria-hidden="true">*</span></label><textarea id="supplier-products" name="productCommodity" required rows={3} value={form.productCommodity} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} placeholder="Describe the products or commodities you offer." /></div>
          <div className="mt-5"><label htmlFor="supplier-capacity" className={labelClass}>Production / Supply Capacity</label><input id="supplier-capacity" name="supplyCapacity" value={form.supplyCapacity} onChange={updateField} disabled={submitTrade.isPending} className={inputClass} /></div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2"><div><label htmlFor="supplier-export-markets" className={labelClass}>Current Export Markets</label><textarea id="supplier-export-markets" name="currentExportMarkets" rows={3} value={form.currentExportMarkets} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} /></div><div><label htmlFor="supplier-certifications" className={labelClass}>Certifications</label><textarea id="supplier-certifications" name="certifications" rows={3} value={form.certifications} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} /></div></div>
          <div className="mt-5"><label htmlFor="supplier-target-markets" className={labelClass}>Markets You Are Seeking to Enter</label><textarea id="supplier-target-markets" name="targetMarkets" rows={3} value={form.targetMarkets} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} /></div>
        </>
      )}
      <div className="mt-5"><label htmlFor={`${inquiryType}-additional`} className={labelClass}>Additional {isBuyer ? "Requirements" : "Information"}</label><textarea id={`${inquiryType}-additional`} name="additionalInformation" rows={5} value={form.additionalInformation} onChange={updateField} disabled={submitTrade.isPending} className={`${inputClass} resize-y`} placeholder="Share any relevant context for the relationship you are looking to develop." /></div>
      <button type="submit" disabled={submitTrade.isPending} className="btn-gold mt-7 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]">{submitTrade.isPending ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Sending request</> : <>{title}<ArrowRight size={15} aria-hidden="true" /></>}</button>
      <p className="mt-4 text-center text-xs leading-relaxed text-[#756F66]">JRWorks facilitates business development, sourcing, referrals, and trade conversations. Submission does not create a transaction or commitment.</p>
    </form>
  );
}

export default function Commodities() {
  const pageRef = useFadeUp();

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO
        title="Global Trade & Commodity Sourcing | JRWorks Technical Solutions"
        description="JRWorks connects qualified buyers, suppliers, producers, and commercial partners across U.S. and international markets through sourcing, business development, and trade facilitation."
        canonical="/commodities"
        ogType="website"
      />
      <Navigation />
      <main>
        <PageHero
          eyebrow="Global Trade & Commodities"
          title={<>Global Connections. <span className="text-gold-gradient">Real Opportunities.</span></>}
          description="JRWorks Technical Solutions helps connect qualified buyers, suppliers, producers, and distribution partners across domestic and international markets. Through our growing network of business relationships, we help identify sourcing opportunities, establish strategic connections, and facilitate conversations that move products across borders."
        >
          <a href="#buyer-request" className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]">Discuss a Trade Opportunity <ArrowRight size={16} aria-hidden="true" /></a>
          <a href="#supplier-request" className="btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Become a Trade Partner <ArrowRight size={16} aria-hidden="true" /></a>
        </PageHero>

        <section className="bg-white py-20 sm:py-24">
          <div className="container">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <SectionHeading eyebrow="Connecting markets" title="Connecting Markets. Creating Opportunity." description="International trade often comes down to finding the right partner. JRWorks works with businesses seeking reliable connections between buyers and suppliers in the United States and global markets." />
              <p className="pb-12 text-base leading-relaxed text-[#635F58] lg:pb-0">Whether an organization is looking to source products, expand into the U.S. market, identify international buyers, or establish new supplier relationships, we help bridge the gap.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {[{ title: "U.S. Suppliers", subtitle: "International Buyers", description: "Open conversations with qualified overseas buyers, distributors, and commercial partners." }, { title: "International Suppliers", subtitle: "U.S. Buyers", description: "Explore relationship-building pathways into U.S. distribution and commercial markets." }].map((direction, index) => (
                <article key={direction.title} className="fade-up border border-[#E5E0D7] bg-[#F7F5F0] p-7 sm:p-9" style={{ transitionDelay: `${index * 80}ms` }}>
                  <div className="flex items-center justify-between"><Globe2 size={29} strokeWidth={1.5} className="text-[#C88715]" aria-hidden="true" /><span className="font-['Montserrat'] text-xs font-black text-[#111111]/25">0{index + 1}</span></div>
                  <p className="mt-8 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">{direction.title}</p>
                  <div className="my-4 flex items-center gap-3 text-[#C88715]"><span className="h-px flex-1 bg-[#E8AE2D]/60" /><ArrowRight size={18} aria-hidden="true" /><span className="h-px flex-1 bg-[#E8AE2D]/60" /></div>
                  <p className="font-['Montserrat'] text-xl font-black tracking-tight text-[#111111]">{direction.subtitle}</p>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[#635F58]">{direction.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#111111] py-20 sm:py-24">
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-35" />
          <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full border border-[#E8AE2D]/10" />
          <div className="container relative">
            <div className="max-w-3xl"><p className="eyebrow-rule mb-5">Markets we explore</p><h2 className="font-['Montserrat'] text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">Across Products. Across Markets. Across Borders.</h2><p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">Our network and opportunities continue to evolve. If your organization is seeking a specific product, supplier, buyer, or market connection, contact our team to discuss your requirements.</p></div>
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {markets.map((market, index) => <div key={market} className="fade-up border border-white/10 bg-white/[0.035] p-5 transition-colors hover:border-[#E8AE2D]/40" style={{ transitionDelay: `${index * 40}ms` }}><span className="font-['Montserrat'] text-[10px] font-bold tracking-[0.14em] text-[#E8AE2D]">0{index + 1}</span><p className="mt-5 font-['Montserrat'] text-base font-black leading-snug text-white">{market}</p></div>)}
            </div>
          </div>
        </section>

        <section className="bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="What we do" title="From Opportunity to Connection" description="JRWorks supports the relationship-building work that helps qualified parties explore commercial possibilities with clearer context and more productive communication." />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {services.map((service, index) => { const Icon = service.icon; return <article key={service.title} className="fade-up border border-[#E5E0D7] bg-white p-6" style={{ transitionDelay: `${index * 45}ms` }}><Icon size={26} strokeWidth={1.55} className="text-[#C88715]" aria-hidden="true" /><h3 className="mt-7 font-['Montserrat'] text-lg font-black tracking-tight text-[#111111]">{service.title}</h3><p className="mt-3 text-sm leading-relaxed text-[#635F58]">{service.description}</p></article>; })}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-24">
          <div className="container grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div><p className="eyebrow-rule mb-5">Our approach</p><h2 className="font-['Montserrat'] text-3xl font-black leading-tight tracking-tight text-[#111111] sm:text-4xl">Relationships First. Opportunities Second.</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">International trade requires more than finding a product online. It requires trusted relationships, clear communication, commercial due diligence, and partners capable of executing.</p><p className="mt-4 text-base leading-relaxed text-[#635F58]">JRWorks approaches each opportunity individually. We work to understand the requirements of both sides, identify potential matches, and facilitate productive conversations between qualified parties.</p></div>
            <ol className="grid gap-3 sm:grid-cols-5" aria-label="JRWorks trade facilitation process">
              {["Understand", "Research", "Connect", "Facilitate", "Grow"].map((step, index) => <li key={step} className="fade-up flex min-h-28 flex-col justify-between border border-[#E5E0D7] bg-[#F7F5F0] p-5" style={{ transitionDelay: `${index * 55}ms` }}><span className="font-['Montserrat'] text-[10px] font-bold tracking-[0.14em] text-[#C88715]">0{index + 1}</span><span className="font-['Montserrat'] text-base font-black tracking-tight text-[#111111]">{step}</span></li>)}
            </ol>
          </div>
        </section>

        <section id="buyer-request" className="scroll-mt-20 bg-[#F7F5F0] py-20 sm:py-24">
          <div className="container grid gap-12 lg:grid-cols-[0.74fr_1.26fr]">
            <aside className="fade-up"><p className="eyebrow-rule mb-5">For buyers</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Looking for a Supplier?</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">Tell us what you are sourcing. From individual products to larger commercial requirements, our team can explore our network and identify potential supplier relationships that align with your needs.</p><div className="mt-9 border-l-2 border-[#E8AE2D] pl-5"><ShoppingBasket size={25} strokeWidth={1.55} className="text-[#C88715]" aria-hidden="true" /><p className="mt-4 text-sm leading-relaxed text-[#635F58]">Please provide only the information needed to begin a conversation. Do not include confidential pricing, transaction, or financial details in this initial form.</p></div></aside>
            <div className="fade-up" style={{ transitionDelay: "100ms" }}><TradeInquiryForm inquiryType="buyer" /></div>
          </div>
        </section>

        <section id="supplier-request" className="scroll-mt-20 bg-white py-20 sm:py-24">
          <div className="container grid gap-12 lg:grid-cols-[0.74fr_1.26fr]">
            <aside className="fade-up"><p className="eyebrow-rule mb-5">For suppliers</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Ready to Reach New Markets?</h2><p className="mt-5 text-base leading-relaxed text-[#635F58]">JRWorks works with suppliers and producers interested in developing new commercial relationships in the United States and international markets.</p><div className="mt-9 border-l-2 border-[#E8AE2D] pl-5"><Factory size={25} strokeWidth={1.55} className="text-[#C88715]" aria-hidden="true" /><p className="mt-4 text-sm leading-relaxed text-[#635F58]">Share the product categories, capacity, and market-development goals that help establish whether a productive introduction may be possible.</p></div></aside>
            <div className="fade-up" style={{ transitionDelay: "100ms" }}><TradeInquiryForm inquiryType="supplier" /></div>
          </div>
        </section>

        <section className="bg-[#111111] py-20 sm:py-24">
          <div className="container grid gap-10 border border-white/10 bg-white/[0.035] p-8 lg:grid-cols-[1fr_0.9fr] lg:p-11">
            <div><p className="eyebrow-rule mb-5">Why JRWorks</p><h2 className="font-['Montserrat'] text-3xl font-black tracking-tight text-white sm:text-4xl">Business Development + Relationships + Execution</h2><p className="mt-5 max-w-2xl text-base leading-relaxed text-white/60">JRWorks Technical Solutions was built around solving business problems and connecting organizations with the resources necessary to execute. Our Global Trade & Commodities initiative extends that approach into international sourcing and market development.</p><p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60">We leverage relationships, research, technology, and business development to help uncover and facilitate commercial opportunities.</p></div>
            <div className="flex flex-col justify-end gap-3 lg:items-start"><a href="#buyer-request" className="btn-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Discuss a Trade Opportunity <ArrowRight size={16} aria-hidden="true" /></a><a href="#supplier-request" className="btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8AE2D]">Become a Trade Partner <ArrowRight size={16} aria-hidden="true" /></a></div>
          </div>
        </section>

        <section className="bg-[#E8AE2D] py-16 sm:py-20">
          <div className="container grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-end"><div><p className="font-['Montserrat'] text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111]/65">Start the conversation</p><h2 className="mt-4 font-['Montserrat'] text-3xl font-black tracking-tight text-[#111111] sm:text-4xl">Let&apos;s Find the Right Connection.</h2><p className="mt-4 max-w-2xl text-base leading-relaxed text-[#111111]/75">Whether you are searching for a product, looking for a buyer, expanding into a new market, or exploring a strategic trade opportunity, let&apos;s start the conversation.</p></div><div className="flex flex-col gap-3 sm:flex-row lg:justify-end"><a href="#buyer-request" className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111111] px-6 py-4 font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-white transition-transform duration-150 hover:bg-[#242321] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8AE2D]">Discuss a Trade Opportunity <ArrowRight size={15} aria-hidden="true" /></a><a href="#supplier-request" className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#111111]/60 px-6 py-4 font-['Montserrat'] text-xs font-bold uppercase tracking-[0.1em] text-[#111111] transition-colors hover:bg-[#111111]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8AE2D]">Become a Trade Partner <ArrowRight size={15} aria-hidden="true" /></a></div></div>
        </section>

        <section className="bg-[#F7F5F0] py-8"><div className="container"><p className="mx-auto max-w-5xl text-center text-xs leading-relaxed text-[#756F66]">JRWorks Technical Solutions provides business development, sourcing, referral, and trade-facilitation services. JRWorks does not represent itself as a commodity exchange, financial institution, customs broker, freight carrier, or commodity producer. Transactions are subject to independent verification, due diligence, applicable regulations, and agreements between participating parties.</p></div></section>
      </main>
      <Footer />
    </div>
  );
}
