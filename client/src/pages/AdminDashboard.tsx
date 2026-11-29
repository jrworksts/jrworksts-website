/**
 * AdminDashboard.tsx
 * Admin-only view for Bottleneck Check™ assessment submissions.
 * Requires the user to be logged in with role=admin.
 */

import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/useAuth";

import SEO from "@/components/SEO";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Globe,
  Users,
  Building2,
  Calendar,
  AlertCircle,
  Activity,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Loader2,
  Lock,
  Send,
} from "lucide-react";

type Assessment = {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string | null;
  website: string | null;
  industry: string | null;
  teamSize: string | null;
  salesIssues: string[];
  followUpIssues: string[];
  operationsIssues: string[];
  technologyIssues: string[];
  marketingIssues: string[];
  dataIssues: string[];
  ownerDependencyIssues: string[];
  biggestChallenge: string | null;
  desiredOutcome: string | null;
  submittedAt: Date | null;
};

type OutreachDashboardData = {
  stats: { total: number; pending: number; queued: number; emailed: number; failed: number; replied: number };
  runs: Array<{ id: number; status: string; expectedCount: number; sentCount: number; failedCount: number; unconfirmedCount: number; createdAt: Date | null; lastActivityAt: Date | null }>;
  prospects: Array<{ id: number; segment: string }>;
  emails: Array<{ id: number; segment: string; deliveryStatus: string }>;
};

function IssueGroup({ label, items }: { label: string; items: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mb-3">
      <p className="text-xs font-semibold text-[#E8AE2D] uppercase tracking-wider mb-1">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className="text-xs bg-[#111111]/8 border border-[#111111]/12 text-[#333333] rounded-full px-2.5 py-0.5"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function AssessmentCard({ a }: { a: Assessment }) {
  const [expanded, setExpanded] = useState(false);

  const allIssues = [
    ...a.salesIssues,
    ...a.followUpIssues,
    ...a.operationsIssues,
    ...a.technologyIssues,
    ...a.marketingIssues,
    ...a.dataIssues,
    ...a.ownerDependencyIssues,
  ];

  const submittedDate = a.submittedAt
    ? new Date(a.submittedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Unknown";

  return (
    <div className="bg-white border border-[#E5E5E5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Card header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3
                className="text-base font-bold text-[#111111] truncate"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                {a.name}
              </h3>
              <span className="shrink-0 text-xs bg-[#E8AE2D]/15 text-[#8B6200] font-semibold px-2 py-0.5 rounded-full">
                {allIssues.length} issues
              </span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#555555]">
              <span className="flex items-center gap-1">
                <Building2 size={13} className="shrink-0" />
                {a.company}
              </span>
              {a.industry && (
                <span className="flex items-center gap-1">
                  <Users size={13} className="shrink-0" />
                  {a.industry}
                  {a.teamSize ? ` (${a.teamSize})` : ""}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar size={13} className="shrink-0" />
                {submittedDate}
              </span>
            </div>
          </div>

          <button
            onClick={() => setExpanded((v) => !v)}
            className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#E8AE2D] hover:text-[#c49820] transition-colors mt-1"
          >
            {expanded ? (
              <>
                Collapse <ChevronUp size={14} />
              </>
            ) : (
              <>
                Details <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        {/* Contact row */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm">
          <a
            href={`mailto:${a.email}`}
            className="flex items-center gap-1 text-[#E8AE2D] hover:underline"
          >
            <Mail size={13} />
            {a.email}
          </a>
          {a.phone && (
            <a
              href={`tel:${a.phone}`}
              className="flex items-center gap-1 text-[#555555] hover:text-[#111111]"
            >
              <Phone size={13} />
              {a.phone}
            </a>
          )}
          {a.website && (
            <a
              href={a.website.startsWith("http") ? a.website : `https://${a.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[#555555] hover:text-[#111111]"
            >
              <Globe size={13} />
              {a.website}
            </a>
          )}
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-[#F0F0F0] px-5 py-4 bg-[#FAFAFA]">
          <IssueGroup label="Sales & Lead Generation" items={a.salesIssues} />
          <IssueGroup label="Customer Follow-Up" items={a.followUpIssues} />
          <IssueGroup label="Operations & Workflow" items={a.operationsIssues} />
          <IssueGroup label="Technology & Automation" items={a.technologyIssues} />
          <IssueGroup label="Marketing & Visibility" items={a.marketingIssues} />
          <IssueGroup label="Data & Reporting" items={a.dataIssues} />
          <IssueGroup label="Owner Dependency" items={a.ownerDependencyIssues} />

          {a.biggestChallenge && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-[#E8AE2D] uppercase tracking-wider mb-1">
                Biggest Challenge
              </p>
              <p className="text-sm text-[#333333] leading-relaxed">{a.biggestChallenge}</p>
            </div>
          )}

          {a.desiredOutcome && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-[#E8AE2D] uppercase tracking-wider mb-1">
                Desired Outcome
              </p>
              <p className="text-sm text-[#333333] leading-relaxed">{a.desiredOutcome}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatTimestamp(value: Date | null | undefined) {
  return value ? new Date(value).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Not recorded";
}

function OutreachStatusBadge({ status }: { status: string }) {
  const tone = status === "completed" || status === "sent" || status === "emailed"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : status === "failed" || status === "partial_failure" || status === "stalled"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-amber-50 text-amber-800 border-amber-200";
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${tone}`}>{status.replace(/_/g, " ")}</span>;
}

function OutreachDashboardSection({ data }: { data: OutreachDashboardData }) {
  const { stats, runs, prospects, emails } = data;
  const campaignRows = ["nonprofits", "insurance", "hvac_trades"].map((segment) => ({
    segment,
    label: segment === "hvac_trades" ? "HVAC and Trades" : segment.charAt(0).toUpperCase() + segment.slice(1),
    prospects: prospects.filter((prospect) => prospect.segment === segment),
    emails: emails.filter((email) => email.segment === segment),
  }));

  return (
    <section className="mt-16 border-t border-[#E5E5E5] pt-12" aria-labelledby="outreach-dashboard-title">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E8AE2D]">Outreach operations</p>
          <h2 id="outreach-dashboard-title" className="mt-3 font-['Montserrat'] text-2xl font-black tracking-tight text-[#111111]">Campaign delivery tracker</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#666666]">Confirmed Gmail sends are tracked separately from queued messages. Failed or stalled delivery runs trigger an immediate owner alert. Routine activity is consolidated into the Saturday recap.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#666666]"><Activity size={15} className="text-[#C88715]" aria-hidden="true" />Campaigns are segmented by audience</div>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Pending", stats.pending, Clock3, "text-[#80651A]"],
          ["Queued", stats.queued, Send, "text-[#80651A]"],
          ["Confirmed sent", stats.emailed, CheckCircle2, "text-emerald-700"],
          ["Failed", stats.failed, CircleAlert, "text-red-700"],
          ["Replied", stats.replied, Mail, "text-[#C88715]"],
        ].map(([label, value, Icon, tone]) => {
          const MetricIcon = Icon as typeof Activity;
          return <article key={label as string} className="border border-[#E5E5E5] bg-white p-4 shadow-sm"><MetricIcon size={18} className={tone as string} aria-hidden="true" /><p className="mt-5 font-['Montserrat'] text-2xl font-black text-[#111111]">{value as number}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#77716A]">{label as string}</p></article>;
        })}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="overflow-hidden border border-[#E5E5E5] bg-white shadow-sm">
          <div className="border-b border-[#E5E5E5] px-5 py-4"><h3 className="font-['Montserrat'] text-sm font-black text-[#111111]">Recent campaign runs</h3></div>
          {runs.length === 0 ? <p className="px-5 py-8 text-sm text-[#666666]">No outreach runs have been recorded yet.</p> : <div className="divide-y divide-[#EEECE7]">{runs.map((run) => <article key={run.id} className="px-5 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-['Montserrat'] text-sm font-black text-[#111111]">Run #{run.id}</p><p className="mt-1 text-xs text-[#77716A]">Started {formatTimestamp(run.createdAt)} · Last activity {formatTimestamp(run.lastActivityAt)}</p></div><OutreachStatusBadge status={run.status} /></div><div className="mt-4 grid grid-cols-4 gap-2 text-center"><div><p className="text-sm font-bold text-[#111111]">{run.expectedCount}</p><p className="text-[9px] font-bold uppercase tracking-wide text-[#77716A]">Expected</p></div><div><p className="text-sm font-bold text-emerald-700">{run.sentCount}</p><p className="text-[9px] font-bold uppercase tracking-wide text-[#77716A]">Sent</p></div><div><p className="text-sm font-bold text-red-700">{run.failedCount}</p><p className="text-[9px] font-bold uppercase tracking-wide text-[#77716A]">Failed</p></div><div><p className="text-sm font-bold text-[#80651A]">{run.unconfirmedCount}</p><p className="text-[9px] font-bold uppercase tracking-wide text-[#77716A]">Queued</p></div></div></article>)}</div>}
        </div>

        <div className="overflow-hidden border border-[#E5E5E5] bg-white shadow-sm">
          <div className="border-b border-[#E5E5E5] px-5 py-4"><h3 className="font-['Montserrat'] text-sm font-black text-[#111111]">Campaign segmentation</h3></div>
          <div className="divide-y divide-[#EEECE7]">{campaignRows.map((campaign) => {
            const sent = campaign.emails.filter((email) => email.deliveryStatus === "sent").length;
            const failed = campaign.emails.filter((email) => email.deliveryStatus === "failed").length;
            const queued = campaign.emails.filter((email) => email.deliveryStatus === "queued").length;
            return <article key={campaign.segment} className="px-5 py-4"><div className="flex items-center justify-between gap-3"><p className="font-['Montserrat'] text-sm font-black text-[#111111]">{campaign.label}</p><p className="text-xs text-[#77716A]">{campaign.prospects.length} prospects</p></div><p className="mt-2 text-xs leading-relaxed text-[#666666]">{sent} confirmed sent · {failed} failed · {queued} queued</p></article>;
          })}</div>
        </div>
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { data, isLoading, error } = trpc.admin.listAssessments.useQuery(undefined, {
    enabled: !!user,
  });
  const outreach = trpc.admin.outreachDashboard.useQuery(undefined, {
    enabled: !!user,
  });

  // Auth loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F8F8] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#E8AE2D]" />
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <Lock size={40} className="text-[#E8AE2D] mx-auto mb-6" />
          <h1
            className="text-2xl font-bold text-white mb-3"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Admin Access Required
          </h1>
          <p className="text-[#AAAAAA] mb-8 text-sm leading-relaxed">
            You need to sign in with your admin account to view this page.
          </p>
          <a
            href="/admin/login"
            className="inline-block bg-[#E8AE2D] text-[#111111] font-bold text-xs tracking-widest uppercase px-8 py-4 hover:bg-[#d49e20] transition-colors"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // Forbidden (logged in but not admin)
  if (error && error.message === "Admin access required") {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <AlertCircle size={40} className="text-red-400 mx-auto mb-6" />
          <h1
            className="text-2xl font-bold text-white mb-3"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Access Denied
          </h1>
          <p className="text-[#AAAAAA] text-sm">
            Your account does not have admin privileges.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F8] text-[#111111]">
      <SEO
        title="Admin Dashboard | JRWorks Technical Solutions"
        description="Admin view for Bottleneck Check™ assessment submissions."
        canonical="/admin"
      />
      <Navigation />

      <section className="pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto">

          {/* Header */}
          <div className="mb-10">
            <p
              className="text-xs font-bold tracking-widest uppercase text-[#E8AE2D] mb-3"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Admin Dashboard
            </p>
            <h1
              className="text-3xl font-black text-[#111111] mb-2"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              Bottleneck Check&#8482; Submissions
            </h1>
            <p className="text-[#666666] text-sm">
              All assessment submissions, newest first. Click any card to expand the full detail.
            </p>
          </div>

          {/* Stats bar */}
          {data && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Total Submissions", value: data.length },
                {
                  label: "This Week",
                  value: data.filter((a) => {
                    if (!a.submittedAt) return false;
                    const d = new Date(a.submittedAt);
                    const now = new Date();
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    return d >= weekAgo;
                  }).length,
                },
                {
                  label: "With Challenges Noted",
                  value: data.filter((a) => a.biggestChallenge && a.biggestChallenge.trim() !== "").length,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-[#E5E5E5] rounded-xl p-5 text-center shadow-sm"
                >
                  <p
                    className="text-3xl font-black text-[#111111] mb-1"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#888888] uppercase tracking-wider font-semibold">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={32} className="animate-spin text-[#E8AE2D]" />
            </div>
          )}

          {/* Empty state */}
          {!isLoading && data && data.length === 0 && (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-full bg-[#E8AE2D]/10 flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={28} className="text-[#E8AE2D]" />
              </div>
              <h2
                className="text-xl font-bold text-[#111111] mb-2"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                No submissions yet
              </h2>
              <p className="text-[#666666] text-sm mb-6">
                Submissions will appear here as prospects complete the assessment.
              </p>
              <Link href="/bottleneck-check">
                <button className="bg-[#E8AE2D] text-[#111111] font-bold text-xs tracking-widest uppercase px-6 py-3 hover:bg-[#d49e20] transition-colors">
                  View the Bottleneck Check&#8482; Page
                </button>
              </Link>
            </div>
          )}

          {/* Submissions list */}
          {!isLoading && data && data.length > 0 && (
            <div className="space-y-4">
              {data.map((a) => (
                <AssessmentCard key={a.id} a={a} />
              ))}
            </div>
          )}

          {outreach.isLoading && <div className="mt-16 flex items-center gap-3 border-t border-[#E5E5E5] pt-12 text-sm text-[#666666]"><Loader2 size={18} className="animate-spin text-[#E8AE2D]" />Loading outreach delivery tracker</div>}
          {outreach.data && <OutreachDashboardSection data={outreach.data} />}

        </div>
      </section>

      <Footer />
    </div>
  );
}
