export const REPORT_COMMENT_MAX = 500;

export interface ReportRequest {
  publicationId: number;
  reasonCode: string;
  comment?: string;
}

export type ReportRequestResult =
  | { ok: true; body: ReportRequest }
  | { ok: false; error: "REASON_REQUIRED" | "COMMENT_TOO_LONG" };

export type ReportResult = { ok: true } | { ok: false; code: string };

export function canReport({ owner, adopted }: { owner: boolean; adopted: boolean }): boolean {
  return !owner && !adopted;
}

export function buildReportRequest(
  publicationId: number,
  reasonCode: string | null,
  comment: string,
): ReportRequestResult {
  if (!reasonCode) return { ok: false, error: "REASON_REQUIRED" };
  const trimmed = comment.trim();
  if (trimmed.length > REPORT_COMMENT_MAX) return { ok: false, error: "COMMENT_TOO_LONG" };
  return { ok: true, body: trimmed ? { publicationId, reasonCode, comment: trimmed } : { publicationId, reasonCode } };
}

export function isAlreadyReported(code: string): boolean {
  return code === "REPORT_ALREADY_EXISTS";
}

export function reportErrorMessage(code: string): string {
  switch (code) {
    case "REPORT_NOT_REPORTABLE":
      return "Esta mascota ya fue adoptada y no se puede reportar.";
    case "PUBLICATION_NOT_FOUND":
      return "Esta publicación ya no existe.";
    case "REPORT_OWN_PUBLICATION":
      return "No podés reportar tu propia publicación.";
    case "REPORT_REASON_NOT_FOUND":
      return "Ese motivo ya no está disponible. Recargá la página y elegí otro.";
    case "VALIDATION_ERROR":
      return "Revisá el motivo y el comentario.";
    default:
      return "No pudimos enviar el reporte. Probá de nuevo.";
  }
}

export type ReportFailureOutcome = "reported" | "close-and-refresh" | "show-error";

export function reportFailureOutcome(code: string): ReportFailureOutcome {
  if (isAlreadyReported(code)) return "reported";
  if (code === "REPORT_NOT_REPORTABLE" || code === "PUBLICATION_NOT_FOUND") return "close-and-refresh";
  return "show-error";
}
