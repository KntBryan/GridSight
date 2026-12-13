"use client";

import { useState, useEffect, useRef } from "react";
import { X, Send, MapPin, Camera, ShieldCheck, Check, AlertCircle } from "lucide-react";
import { SURIGAO_CITY_BARANGAYS } from "@/lib/surigao-city-barangays";
import { queueReport } from "@/lib/offline-queue";
import { useTheme } from "./preview-theme";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { AnimatePresence, MOTION_DURATION, MOTION_EASE, m } from "@/components/ui/motion";

interface PreviewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessToast: (msg: string) => void;
  onAuthRequired: () => void;
}

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MIN_NOTES_HEIGHT = 84;
const MAX_AUTO_NOTES_HEIGHT = 240;
const MAX_MANUAL_NOTES_HEIGHT = 360;

export function PreviewReportModal({
  isOpen,
  onClose,
  onSuccessToast,
  onAuthRequired,
}: PreviewReportModalProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [barangaySlug, setBarangaySlug] = useState(SURIGAO_CITY_BARANGAYS[0].slug);
  const [observation, setObservation] = useState<"no_power" | "flickering" | "restored">("no_power");
  const [notes, setNotes] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const [manualNotesHeight, setManualNotesHeight] = useState<number | null>(null);
  const resizeDragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    const el = notesRef.current;
    if (!el || !isOpen || submitted) return;
    el.style.height = "auto";
    const autoHeight = Math.min(Math.max(el.scrollHeight, MIN_NOTES_HEIGHT), MAX_AUTO_NOTES_HEIGHT);
    const targetHeight = manualNotesHeight != null
      ? Math.max(manualNotesHeight, Math.min(el.scrollHeight, MAX_MANUAL_NOTES_HEIGHT))
      : autoHeight;
    el.style.height = `${targetHeight}px`;
    el.style.overflowY = el.scrollHeight > targetHeight ? "auto" : "hidden";
  }, [notes, isOpen, submitted, manualNotesHeight]);

  useEffect(() => {
    if (isOpen) {
      setSubmitError("");
    } else {
      setSelectedPhoto(null);
      setManualNotesHeight(null);
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
        setPhotoPreviewUrl(null);
      }
    }
  }, [isOpen, photoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  function handlePhotoSelect(file: File) {
    setSubmitError("");
    if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
      setSubmitError("Photo must be a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setSubmitError(`Photo size is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Maximum allowed is 4 MB.`);
      return;
    }
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setSelectedPhoto(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  }

  function handlePhotoRemove() {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
    }
    setSelectedPhoto(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    // If client is offline, queue into IndexedDB
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      try {
        const requestId = crypto.randomUUID();
        await queueReport({
          requestId,
          areaSlug: barangaySlug,
          status: observation,
          notes: notes.trim(),
          latitude: null,
          longitude: null,
          photo: selectedPhoto,
          queuedAt: new Date().toISOString(),
        });
        setSubmitted(true);
        onSuccessToast("Saved offline. Your report will automatically send when connection returns.");
        setTimeout(() => {
          setSubmitted(false);
          onClose();
        }, 1500);
      } catch {
        setSubmitError("Could not save report offline. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      const body = new FormData();
      body.set("areaSlug", barangaySlug);
      body.set("status", observation);
      body.set("notes", notes.trim());
      if (selectedPhoto) {
        body.set("photo", selectedPhoto);
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        body,
      });

      if (res.status === 401) {
        onAuthRequired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(data.error || "Your report could not be submitted. Please try again.");
        return;
      }

      setSubmitted(true);
      onSuccessToast("Your community report was submitted for city staff verification.");
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1500);
    } catch {
      // Network failure, try saving offline
      try {
        const requestId = crypto.randomUUID();
        await queueReport({
          requestId,
          areaSlug: barangaySlug,
          status: observation,
          notes: notes.trim(),
          latitude: null,
          longitude: null,
          photo: selectedPhoto,
          queuedAt: new Date().toISOString(),
        });
        setSubmitted(true);
        onSuccessToast("Connection lost. Report saved offline and will send automatically.");
        setTimeout(() => {
          setSubmitted(false);
          onClose();
        }, 1500);
      } catch {
        setSubmitError("Could not connect to GridSight. Check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        /* Overlay */
        <m.div
          key="report-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
          transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.enter }}
          className={`fixed inset-0 z-[1000] flex items-center justify-center p-4 backdrop-blur-sm transition-colors duration-300 ${
            isDark ? "bg-black/75" : "bg-slate-900/50"
          }`}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          {/* Modal Panel */}
          <m.div
            key="report-modal-panel"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit } }}
            transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE.enter }}
            className={`relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl transition-colors duration-300 ${
              isDark
                ? "border-white/15 bg-[#0b1a2e] text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
        {/* Modal Header */}
        <div
          className={`sticky top-0 z-10 flex items-center justify-between border-b px-4 sm:px-6 py-3.5 sm:py-4 backdrop-blur-md ${
            isDark ? "border-white/[0.08] bg-[#0b1a2e]/95" : "border-slate-100 bg-white/95"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/20 text-blue-400">
              <MapPin size={17} />
            </div>
            <div>
              <h3
                className={`font-heading text-[16px] font-bold ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Report an Outage
              </h3>
              <p className={`text-[11px] ${isDark ? "text-white/50" : "text-slate-500"}`}>
                Surigao City pilot · 54 Barangays
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-1.5 transition ${
              isDark
                ? "text-white/40 hover:bg-white/10 hover:text-white"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Success State */}
        {submitted ? (
          <div className="p-8 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/20 text-emerald-400 mb-3">
              <Check size={24} />
            </div>
            <h4
              className={`font-heading text-[18px] font-bold ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Report Submitted!
            </h4>
            <p className={`mt-1 text-[13px] ${isDark ? "text-white/60" : "text-slate-500"}`}>
              Your observation will be grouped into the nearest cluster and reviewed by city dispatch.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            {submitError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-[13px] text-red-500"
              >
                {submitError}
              </p>
            )}

            {/* Barangay Selection */}
            <div>
              <label
                className={`block text-[12px] font-semibold mb-1.5 ${
                  isDark ? "text-white/70" : "text-slate-600"
                }`}
              >
                Barangay
              </label>
              <select
                value={barangaySlug}
                onChange={(e) => setBarangaySlug(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-[13.5px] outline-none transition focus:border-blue-500 ${
                  isDark
                    ? "border-white/10 bg-[#081524] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-900 focus:bg-white"
                }`}
              >
                {SURIGAO_CITY_BARANGAYS.map((b) => (
                  <option
                    key={b.code}
                    value={b.slug}
                    className={isDark ? "bg-[#0b1a2e]" : "bg-white"}
                  >
                    {b.name} ({b.territory})
                  </option>
                ))}
              </select>
            </div>

            {/* Observation Type */}
            <div>
              <label
                className={`block text-[12px] font-semibold mb-1.5 ${
                  isDark ? "text-white/70" : "text-slate-600"
                }`}
              >
                What do you observe?
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setObservation("no_power")}
                  className={`rounded-xl border p-2 sm:p-2.5 text-center text-[11px] sm:text-[12px] font-semibold transition ${
                    observation === "no_power"
                      ? "border-red-500 bg-red-500/15 text-red-400"
                      : isDark
                      ? "border-white/10 bg-[#081524] text-white/60 hover:text-white"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  }`}
                >
                  No Power
                </button>
                <button
                  type="button"
                  onClick={() => setObservation("flickering")}
                  className={`rounded-xl border p-2 sm:p-2.5 text-center text-[11px] sm:text-[12px] font-semibold transition ${
                    observation === "flickering"
                      ? "border-amber-500 bg-amber-500/15 text-amber-400"
                      : isDark
                      ? "border-white/10 bg-[#081524] text-white/60 hover:text-white"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  }`}
                >
                  Flickering
                </button>
                <button
                  type="button"
                  onClick={() => setObservation("restored")}
                  className={`rounded-xl border p-2 sm:p-2.5 text-center text-[11px] sm:text-[12px] font-semibold transition ${
                    observation === "restored"
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                      : isDark
                      ? "border-white/10 bg-[#081524] text-white/60 hover:text-white"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  }`}
                >
                  Restored
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                className={`block text-[12px] font-semibold mb-1.5 ${
                  isDark ? "text-white/70" : "text-slate-600"
                }`}
              >
                Details or Landmark (Optional)
              </label>
              <div className="relative">
                <Textarea
                  ref={notesRef}
                  isDark={isDark}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Near elementary school, transformer sparked, whole block affected…"
                  rows={3}
                  className="block min-h-[84px] resize-none pr-7 text-[13px] leading-relaxed"
                />
                <div
                  role="separator"
                  aria-orientation="horizontal"
                  aria-label="Resize details box"
                  onPointerDown={(e) => {
                    const el = notesRef.current;
                    if (!el) return;
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    resizeDragRef.current = {
                      startY: e.clientY,
                      startHeight: el.getBoundingClientRect().height,
                    };
                  }}
                  onPointerMove={(e) => {
                    const drag = resizeDragRef.current;
                    if (!drag) return;
                    const next = Math.min(
                      MAX_MANUAL_NOTES_HEIGHT,
                      Math.max(MIN_NOTES_HEIGHT, Math.round(drag.startHeight + (e.clientY - drag.startY))),
                    );
                    setManualNotesHeight(next);
                  }}
                  onPointerUp={(e) => {
                    if (resizeDragRef.current) {
                      resizeDragRef.current = null;
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                    }
                  }}
                  onPointerCancel={() => {
                    resizeDragRef.current = null;
                  }}
                  className={`absolute bottom-1.5 right-1.5 flex h-6 w-6 cursor-ns-resize touch-none select-none items-end justify-end rounded p-1 ${
                    isDark ? "text-white/35 hover:text-white/70" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M10.5 3.5L3.5 10.5M10.5 7.5L7.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Photo Attachment */}
            <div>
              <label
                className={`block text-[12px] font-semibold mb-1.5 ${
                  isDark ? "text-white/70" : "text-slate-600"
                }`}
              >
                Attach Photo Evidence (City staff review only)
              </label>
              
              {selectedPhoto && photoPreviewUrl ? (
                <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${
                  isDark ? "border-white/10 bg-[#081524]" : "border-slate-200 bg-slate-50"
                }`}>
                  <div className="relative h-14 w-14 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-black/20">
                    <img
                      src={photoPreviewUrl}
                      alt="Attachment preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[12.5px] font-medium truncate ${isDark ? "text-white" : "text-slate-800"}`}>
                      {selectedPhoto.name}
                    </p>
                    <p className={`text-[11px] ${isDark ? "text-white/50" : "text-slate-500"}`}>
                      {(selectedPhoto.size / (1024 * 1024)).toFixed(2)} MB · Attached
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePhotoRemove}
                    className="shrink-0 p-1.5 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <label
                    className={`cursor-pointer inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12.5px] font-medium transition ${
                      isDark
                        ? "border-white/10 bg-[#081524] text-white/80 hover:bg-white/[0.06]"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Camera size={15} />
                    <span>Select photo (under 4MB)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handlePhotoSelect(file);
                        }
                      }}
                    />
                  </label>
                  <span className={`text-[11px] ${isDark ? "text-white/40" : "text-slate-400"}`}>
                    JPG, PNG, WebP
                  </span>
                </div>
              )}
            </div>

            {/* Privacy Notice */}
            <div
              className={`flex items-center gap-2 text-[11.5px] pt-1 ${
                isDark ? "text-white/40" : "text-slate-500"
              }`}
            >
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <span>Personal details are protected. Reports are clustered anonymously.</span>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                loadingText="Submitting report…"
                disabled={submitting}
                isDark={isDark}
                className="w-full"
              >
                <Send size={15} />
                <span>Send community report</span>
              </Button>
            </div>
          </form>
        )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
