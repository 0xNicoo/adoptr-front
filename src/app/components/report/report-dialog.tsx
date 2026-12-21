"use client";

import { Description, Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Flag } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { reportPublicationAction } from "@/actions/report";
import Button from "@/app/components/ui/button";
import { FieldError } from "@/app/components/ui/form-field";
import { useToast } from "@/app/components/ui/toast";
import type { ReportReason } from "@/lib/api/models/report/report-reason";
import {
  REPORT_COMMENT_MAX,
  buildReportRequest,
  reportErrorMessage,
  reportFailureOutcome,
} from "@/lib/report/report";

const REASON_REQUIRED = "Elegí un motivo para enviar el reporte.";

export default function ReportDialog({
  publicationId,
  petName,
  reasons,
  open,
  onClose,
  onReported,
}: {
  publicationId: number;
  petName: string;
  reasons: ReportReason[];
  open: boolean;
  onClose: () => void;
  onReported: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [reason, setReason] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [reasonMissing, setReasonMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function reset() {
    setReason(null);
    setComment("");
    setReasonMissing(false);
    setError(null);
  }

  function close() {
    if (pending) return;
    reset();
    onClose();
  }

  function send() {
    const request = buildReportRequest(publicationId, reason, comment);
    if (!request.ok) {
      if (request.error === "REASON_REQUIRED") setReasonMissing(true);
      else setError(reportErrorMessage("VALIDATION_ERROR"));
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await reportPublicationAction(publicationId, reason, comment);
      const outcome = result.ok ? "reported" : reportFailureOutcome(result.code);
      if (result.ok || outcome === "reported") {
        reset();
        onReported();
        return;
      }
      const message = reportErrorMessage(result.code);
      if (outcome === "close-and-refresh") {
        reset();
        onClose();
        toast(message);
        router.refresh();
        return;
      }
      setError(message);
    });
  }

  return (
    <Dialog open={open} onClose={close} className="relative z-50">
      <div aria-hidden="true" className="fixed inset-0 bg-zinc-900/60" />
      <div className="fixed inset-0 flex items-end justify-center md:items-center md:p-5">
        <DialogPanel className="max-h-[90dvh] w-full overflow-y-auto rounded-t-card border-t-3 border-ink bg-surface md:max-h-[calc(100dvh-2rem)] md:max-w-[520px] md:rounded-card md:border-3 md:shadow-panel">
          <div className="halftone flex items-center gap-3 border-b-3 border-ink bg-accent-mustard px-4 py-2.5 md:px-5 md:py-3">
            <span
              aria-hidden="true"
              className="hidden size-10 shrink-0 items-center justify-center rounded-full border-3 border-ink bg-surface md:flex"
            >
              <Flag weight="bold" className="h-5 w-5 text-ink" />
            </span>
            <div className="min-w-0 grow">
              <DialogTitle className="font-display text-[22px] leading-tight md:text-2xl">
                Reportar a {petName}
              </DialogTitle>
              <Description className="text-sm">Contanos qué pasa con esta publicación.</Description>
            </div>
            <button
              type="button"
              onClick={close}
              disabled={pending}
              aria-label="Cerrar"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-ink bg-surface text-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent-teal disabled:cursor-not-allowed"
            >
              <XMarkIcon aria-hidden={true} strokeWidth={3} className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div className="flex flex-col gap-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:gap-3.5 md:px-5 md:pt-4 md:pb-5">
            <fieldset aria-describedby={reasonMissing ? "report-reason-error" : undefined} className="flex flex-col gap-2">
              <legend className="mb-2 text-base font-bold">Motivo</legend>
              {reasons.map((r) => {
                const checked = reason === r.code;
                return (
                  <label
                    key={r.code}
                    className={`relative flex cursor-pointer items-center gap-3 rounded-field px-3.5 py-2 md:items-start has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent-teal ${
                      checked
                        ? "border-3 border-ink bg-paper shadow-hard"
                        : `border-[2.5px] bg-white ${reasonMissing ? "border-danger" : "border-ink"}`
                    }`}
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      value={r.code}
                      checked={checked}
                      onChange={() => {
                        setReason(r.code);
                        setReasonMissing(false);
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 md:mt-0.5 items-center justify-center rounded-full border-3 border-ink bg-white"
                    >
                      <span className={`size-2.5 rounded-full ${checked ? "bg-cta" : "bg-transparent"}`} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[15px] font-bold">{r.label}</span>
                      <span className="hidden text-[13px] leading-snug text-ink-soft md:block">{r.description}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            {reasonMissing && (
              <p
                id="report-reason-error"
                role="alert"
                className="rounded-field border-[2.5px] border-danger bg-danger-soft px-3.5 py-2.5 text-[15px] font-semibold text-danger"
              >
                {REASON_REQUIRED}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="report-comment" className="text-base font-bold">
                Comentario <span className="font-normal text-ink-soft">(opcional)</span>
              </label>
              <textarea
                id="report-comment"
                rows={2}
                maxLength={REPORT_COMMENT_MAX}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                aria-describedby="report-comment-help"
                placeholder="Sumá lo que nos ayude a revisarla"
                className="resize-y rounded-field border-3 border-ink bg-white px-3.5 py-2.5 text-base text-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent-teal"
              />
              <div id="report-comment-help" className="flex justify-between gap-3 text-[13px] text-ink-soft">
                <span>Quien publicó no va a saber que lo reportaste.</span>
                <span>
                  {comment.length}/{REPORT_COMMENT_MAX}
                </span>
              </div>
            </div>

            {error && <FieldError>{error}</FieldError>}

            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="secondary" size="sm" onClick={close} disabled={pending}>
                Cancelar
              </Button>
              <Button variant="cta" size="sm" onClick={send} disabled={pending}>
                {pending ? "Enviando…" : "Enviar reporte"}
              </Button>
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
