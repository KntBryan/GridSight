"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  FileClock,
  MapPin,
  Search,
  Plus,
  Zap,
  Activity,
  Sun,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Camera,
  X,
  ExternalLink,
} from "lucide-react";
import { ThemeProvider, ThemeToggle, useTheme } from "@/components/preview/preview-theme";
import { BrandLogo } from "@/components/brand-logo";
import { PreviewReportModal } from "@/components/preview/preview-report-modal";
import { ProtectedPage } from "@/components/auth/auth-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SkeletonList } from "@/components/ui/skeleton";
import { AnimatePresence, MOTION_DURATION, MOTION_EASE, m } from "@/components/ui/motion";
import { authHref } from "@/lib/auth/return-path.mjs";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Report = {
  id: string;
  status: "no_power" | "flickering" | "restored";
  verification_status: "pending" | "verified" | "dismissed";
  notes: string | null;
  photo_path: string | null;
  created_at: string;
  areas: { name: string; city: string }[] | null;
};

type FilterKey = "all" | "pending" | "verified" | "dismissed";

function ReportsPageInner() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activePhotoModal, setActivePhotoModal] = useState<{ url: string; areaName: string } | null>(null);
  const [photoLoadingId, setPhotoLoadingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  async function handleViewPhoto(report: Report) {
    if (!report.photo_path) return;
    setPhotoLoadingId(report.id);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.storage.from("report-photos").createSignedUrl(report.photo_path, 3600);
      if (error || !data?.signedUrl) {
        showToast("Photo could not be loaded.");
        return;
      }
      setActivePhotoModal({
        url: data.signedUrl,
        areaName: report.areas?.[0]?.name || "Surigao City Area",
      });
    } catch {
      showToast("Photo could not be loaded.");
    } finally {
      setPhotoLoadingId(null);
    }
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("report") === "1") {
      setReportModalOpen(true);
      window.history.replaceState(null, "", window.location.pathname);
    }

    async function loadReports() {
      try {
        const response = await fetch("/api/reports", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) {
          setErrorMsg(result.error || "Sign in to view your report history.");
          setLoading(false);
          return;
        }
        setReports(
          ((result.reports ?? []) as Report[]).map((row) => ({
            ...row,
            areas: Array.isArray(row.areas) ? row.areas : row.areas ? [row.areas] : null,
          }))
        );
      } catch {
        setErrorMsg("Report history is currently unavailable.");
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  function redirectToSignInForReport() {
    router.replace(authHref("/login", "/reports?report=1"));
  }

  const counts = useMemo(
    () => ({
      all: reports.length,
      pending: reports.filter((r) => (r.verification_status || "pending") === "pending").length,
      verified: reports.filter((r) => r.verification_status === "verified").length,
      dismissed: reports.filter((r) => r.verification_status === "dismissed").length,
    }),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const matchFilter = filter === "all" || (r.verification_status || "pending") === filter;
      if (!matchFilter) return false;
      if (!q) return true;
      const areaName = r.areas?.[0]?.name?.toLowerCase() || "";
      const notes = r.notes?.toLowerCase() || "";
      return areaName.includes(q) || notes.includes(q);
    });
  }, [reports, filter, search]);

  const observationPill = (status: Report["status"]) => {
    if (status === "no_power") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/25 px-2.5 py-0.5 text-xs font-semibold text-red-400">
          <Zap size={11} />
          <span>No Power</span>
        </span>
      );
    }
    if (status === "flickering") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/25 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
          <Activity size={11} />
          <span>Flickering</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
        <Sun size={11} />
        <span>Restored</span>
      </span>
    );
  };

  const verificationPill = (status: Report["verification_status"]) => {
    if (status === "verified") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
          <CheckCircle2 size={11} />
          <span>Verified</span>
        </span>
      );
    }
    if (status === "dismissed") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/15 border border-slate-500/25 px-2.5 py-0.5 text-xs font-semibold text-slate-400">
          <XCircle size={11} />
          <span>Dismissed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/25 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
        <AlertCircle size={11} />
        <span>Pending Review</span>
      </span>
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-[#061120] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <m.div
            key="reports-toast"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
            transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.spring }}
            className={`fixed bottom-6 right-6 z-[2000] flex items-center gap-3 rounded-xl border px-4 py-3 text-[13px] shadow-2xl backdrop-blur-md ${
              isDark
                ? "border-blue-500/30 bg-[#0b1a2e] text-white"
                : "border-blue-200 bg-white text-slate-800 shadow-blue-100"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
            <span>{toastMessage}</span>
          </m.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          isDark
            ? "border-white/10 bg-[#061120]/85 text-white"
            : "border-slate-200 bg-white/90 text-slate-900 shadow-sm"
        }`}
      >
        <div className="mx-auto flex h-14 sm:h-[70px] w-full max-w-[1240px] items-center justify-between px-3.5 sm:px-8">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] sm:text-[12.5px] font-semibold whitespace-nowrap transition active:scale-95 shrink-0 ${
                isDark
                  ? "border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/10 hover:text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-sm"
              }`}
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Back to </span>
              <span>Map</span>
            </Link>

            <Link href="/" className="flex items-center gap-2 min-w-0 text-inherit no-underline">
              <BrandLogo size={28} className="rounded-lg" />
              <span className="font-heading text-[14.5px] sm:text-[15px] font-bold tracking-tight truncate">
                GridSight
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />
            <Button
              type="button"
              variant="primary"
              size="sm"
              isDark={isDark}
              onClick={() => setReportModalOpen(true)}
              className="hidden sm:inline-flex rounded-full px-4 py-2 text-[12.5px]"
            >
              <Plus size={14} />
              <span>New report</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8">
        {/* Page Heading - Base44 Style */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                isDark ? "text-blue-400" : "text-blue-600"
              }`}
            >
              Your activity
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] mt-1">
              My reports
            </h1>
            <p className={`text-[13.5px] mt-1 ${isDark ? "text-white/60" : "text-slate-600"}`}>
              Every observation you’ve sent, and whether city staff verified it.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            isDark={isDark}
            onClick={() => setReportModalOpen(true)}
            className="inline-flex sm:hidden rounded-full px-4 py-2.5 text-[13px]"
          >
            <Plus size={14} />
            <span>New report</span>
          </Button>
        </div>

        {/* Card Panel */}
        <Card isDark={isDark} className="overflow-hidden">
          {/* Filter Bar & Search */}
          <div
            className={`p-4 border-b flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
              isDark ? "border-white/10" : "border-slate-100"
            }`}
          >
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: "all", label: "All" },
                  { key: "pending", label: "Pending" },
                  { key: "verified", label: "Verified" },
                  { key: "dismissed", label: "Dismissed" },
                ] as const
              ).map((tab) => {
                const count = counts[tab.key];
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#0d6edc] text-white shadow-sm"
                        : isDark
                        ? "text-white/60 hover:bg-white/[0.06] hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        active
                          ? "bg-white/20 text-white"
                          : isDark
                          ? "bg-white/10 text-white/70"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                  isDark ? "text-white/40" : "text-slate-400"
                }`}
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your reports…"
                isDark={isDark}
                className="h-9 pl-9 pr-3 text-[12.5px]"
              />
            </div>
          </div>

          {/* Table / List Body */}
          {loading ? (
            <SkeletonList rows={4} isDark={isDark} className="border-0 rounded-none shadow-none" />
          ) : errorMsg ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-blue-500/15 text-blue-400">
                <ShieldCheck size={22} />
              </div>
              <h3 className="font-heading text-[16px] font-bold">{errorMsg}</h3>
              {errorMsg.includes("Sign in") && (
                <Link
                  href="/login"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0d6edc] px-5 py-2 text-[13px] font-semibold text-white shadow transition hover:bg-[#0b5ec0]"
                >
                  Sign in to view
                </Link>
              )}
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="p-14 text-center">
              <div
                className={`mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl ${
                  isDark ? "bg-white/[0.04] text-white/40" : "bg-slate-100 text-slate-500"
                }`}
              >
                <FileClock size={26} />
              </div>
              <h3 className="font-heading text-[17px] font-bold">No reports found</h3>
              <p className={`mt-1.5 max-w-sm mx-auto text-[13px] ${isDark ? "text-white/50" : "text-slate-500"}`}>
                {reports.length === 0
                  ? "Every signal you share helps neighbors and city staff track outages across Surigao City."
                  : "No reports match your current filter or search criteria."}
              </p>
              <Button
                type="button"
                variant="primary"
                size="md"
                isDark={isDark}
                onClick={() => setReportModalOpen(true)}
                className="mt-5 rounded-full px-5 py-2 text-[13px]"
              >
                <Plus size={14} />
                <span>Report an outage</span>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              <AnimatePresence initial={false} mode="popLayout">
                {filteredReports.map((report) => {
                  const area = report.areas?.[0];
                  return (
                    <m.div
                      key={report.id}
                      layout="position"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
                      transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.enter }}
                      className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors duration-fast ease-enter ${
                        isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50"
                      }`}
                    >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-heading text-[15px] font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                          {area?.name || "Surigao City Area"}
                        </span>
                        {observationPill(report.status)}
                        {verificationPill(report.verification_status)}
                        {report.photo_path && (
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium border ${
                            isDark ? "border-blue-500/30 bg-blue-500/10 text-blue-400" : "border-blue-200 bg-blue-50 text-blue-600"
                          }`}>
                            <Camera size={11} />
                            <span>Photo</span>
                          </span>
                        )}
                      </div>

                      {report.notes && (
                        <p className={`text-[12.5px] ${isDark ? "text-white/70" : "text-slate-600"}`}>
                          “{report.notes}”
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11.5px] opacity-50">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          <span>{area?.city || "Surigao City"}</span>
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 size={12} />
                          <span>{new Date(report.created_at).toLocaleString()}</span>
                        </span>
                      </div>
                    </div>

                    {report.photo_path && (
                      <div className="shrink-0 self-start sm:self-center">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          isDark={isDark}
                          loading={photoLoadingId === report.id}
                          onClick={() => handleViewPhoto(report)}
                          disabled={photoLoadingId === report.id}
                          className="text-xs"
                        >
                          <Camera size={13} className="text-blue-500" />
                          <span>View photo</span>
                        </Button>
                      </div>
                    )}
                    </m.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </Card>
      </main>

      {/* Report Modal */}
      <PreviewReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSuccessToast={showToast}
        onAuthRequired={redirectToSignInForReport}
      />

      {/* Photo Lightbox Modal */}
      <AnimatePresence>
        {activePhotoModal && (
          <m.div
            key="reports-photo-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
            transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.enter }}
            className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setActivePhotoModal(null)}
          >
            <m.div
              key="reports-photo-panel"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
              transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.enter }}
              className={`relative max-w-2xl w-full max-h-[90vh] flex flex-col rounded-2xl overflow-hidden border shadow-2xl ${
                isDark ? "bg-[#0b1a2e] border-white/15 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
            <div className={`flex items-center justify-between px-4 py-3 border-b ${
              isDark ? "border-white/10" : "border-slate-200"
            }`}>
              <div className="flex items-center gap-2">
                <Camera size={16} className="text-blue-500" />
                <span className="font-heading text-sm font-bold truncate">
                  Attached Photo · {activePhotoModal.areaName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePhotoModal(null)}
                className={`p-1.5 rounded-lg transition ${
                  isDark ? "hover:bg-white/10 text-white/60 hover:text-white" : "hover:bg-slate-100 text-slate-500"
                }`}
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-black/40 flex items-center justify-center p-2 min-h-[240px]">
              <img
                src={activePhotoModal.url}
                alt="Outage evidence"
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg shadow-md"
              />
            </div>
            <div className={`px-4 py-2.5 text-xs flex justify-between items-center border-t ${
              isDark ? "border-white/10 text-white/50" : "border-slate-200 text-slate-500"
            }`}>
              <span>Verified encrypted private storage</span>
              <a
                href={activePhotoModal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-500 hover:underline font-semibold"
              >
                <span>Open original</span>
                <ExternalLink size={12} />
              </a>
            </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ThemeProvider>
      <ProtectedPage
        returnTo="/reports"
        title="Sign in to view your reports"
        description="Create an account or sign in to review your report history and submit an outage report."
      >
        <ReportsPageInner />
      </ProtectedPage>
    </ThemeProvider>
  );
}
