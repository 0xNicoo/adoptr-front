"use client";

import { CheckIcon } from "@heroicons/react/24/outline";
import { Flag } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/app/components/ui/toast";
import type { ReportReason } from "@/lib/api/models/report/report-reason";
import ReportDialog from "./report-dialog";

const REPORTED_TOAST = "Gracias. Vamos a revisar la publicación.";

const linkClass =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 px-1 text-[15px] font-semibold text-ink-soft underline " +
  "underline-offset-3 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent-teal";

export default function ReportPublication({
  publicationId,
  petName,
  reasons,
  loggedIn,
}: {
  publicationId: number;
  petName: string;
  reasons: ReportReason[] | null;
  loggedIn: boolean;
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reported, setReported] = useState(false);

  const flag = <Flag aria-hidden={true} weight="bold" className="h-[18px] w-[18px]" />;

  function onReported() {
    setOpen(false);
    setReported(true);
    toast(REPORTED_TOAST);
  }

  return (
    <div className="border-t-2 border-dashed border-ink/30 pt-3.5">
      {!loggedIn ? (
        <Link href="/login" className={linkClass}>
          {flag}
          Reportar publicación
        </Link>
      ) : reported ? (
        <p role="status" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-ink-soft">
          <CheckIcon aria-hidden={true} strokeWidth={2.6} className="h-[18px] w-[18px]" />
          Ya reportaste esta publicación. La vamos a revisar.
        </p>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={linkClass}>
          {flag}
          Reportar publicación
        </button>
      )}
      {loggedIn && reasons && (
        <ReportDialog
          publicationId={publicationId}
          petName={petName}
          reasons={reasons}
          open={open}
          onClose={() => setOpen(false)}
          onReported={onReported}
        />
      )}
    </div>
  );
}
