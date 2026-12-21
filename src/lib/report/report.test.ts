import { describe, expect, it } from "vitest";
import { buildReportRequest, canReport, isAlreadyReported, reportErrorMessage, reportFailureOutcome } from "./report";

describe("canReport", () => {
  it("permite reportar una ajena en adopción", () => expect(canReport({ owner: false, adopted: false })).toBe(true));
  it("no a quien publicó", () => expect(canReport({ owner: true, adopted: false })).toBe(false));
  it("no una adoptada", () => expect(canReport({ owner: false, adopted: true })).toBe(false));
});

describe("buildReportRequest", () => {
  it("exige motivo", () => expect(buildReportRequest(7, null, "")).toEqual({ ok: false, error: "REASON_REQUIRED" }));
  it("omite el comentario vacío o de espacios", () =>
    expect(buildReportRequest(7, "SPAM", "   ")).toEqual({ ok: true, body: { publicationId: 7, reasonCode: "SPAM" } }));
  it("recorta el comentario", () =>
    expect(buildReportRequest(7, "FRAUD", "  pide plata  ")).toEqual({
      ok: true,
      body: { publicationId: 7, reasonCode: "FRAUD", comment: "pide plata" },
    }));
  it("acepta 500 caracteres", () => expect(buildReportRequest(7, "SPAM", "a".repeat(500)).ok).toBe(true));
  it("rechaza 501 caracteres", () =>
    expect(buildReportRequest(7, "SPAM", "a".repeat(501))).toEqual({ ok: false, error: "COMMENT_TOO_LONG" }));
});

describe("reportErrorMessage", () => {
  it.each([
    ["REPORT_NOT_REPORTABLE", "Esta mascota ya fue adoptada y no se puede reportar."],
    ["PUBLICATION_NOT_FOUND", "Esta publicación ya no existe."],
    ["REPORT_OWN_PUBLICATION", "No podés reportar tu propia publicación."],
    ["REPORT_REASON_NOT_FOUND", "Ese motivo ya no está disponible. Recargá la página y elegí otro."],
    ["VALIDATION_ERROR", "Revisá el motivo y el comentario."],
    ["UNKNOWN_ERROR", "No pudimos enviar el reporte. Probá de nuevo."],
  ])("%s", (code, message) => expect(reportErrorMessage(code)).toBe(message));
});

describe("isAlreadyReported", () => {
  it("reconoce el reporte repetido", () => expect(isAlreadyReported("REPORT_ALREADY_EXISTS")).toBe(true));
  it("no confunde otros códigos", () => expect(isAlreadyReported("REPORT_NOT_REPORTABLE")).toBe(false));
});

describe("reportFailureOutcome", () => {
  it("toma el reporte repetido como hecho", () => expect(reportFailureOutcome("REPORT_ALREADY_EXISTS")).toBe("reported"));
  it.each(["REPORT_NOT_REPORTABLE", "PUBLICATION_NOT_FOUND"])("%s cierra, avisa y recarga", (code) =>
    expect(reportFailureOutcome(code)).toBe("close-and-refresh"));
  it.each(["REPORT_REASON_NOT_FOUND", "VALIDATION_ERROR", "UNKNOWN_ERROR"])("%s queda en el modal", (code) =>
    expect(reportFailureOutcome(code)).toBe("show-error"));
});
