'use server';

import { redirect } from 'next/navigation';
import { ApiError, UNKNOWN_ERROR_CODE } from '@/lib/api/api';
import { reportPublication } from '@/lib/api/calls/report';
import { clearAccessToken } from '@/lib/auth/session';
import { buildReportRequest, type ReportResult } from '@/lib/report/report';

export async function reportPublicationAction(
  publicationId: number,
  reasonCode: string | null,
  comment: string,
): Promise<ReportResult> {
  if (!Number.isInteger(publicationId) || typeof comment !== 'string') {
    return { ok: false, code: 'VALIDATION_ERROR' };
  }
  const request = buildReportRequest(publicationId, reasonCode, comment);
  if (!request.ok) {
    return { ok: false, code: 'VALIDATION_ERROR' };
  }
  let code: string;
  try {
    await reportPublication(request.body);
    return { ok: true };
  } catch (error) {
    code = error instanceof ApiError ? error.code : UNKNOWN_ERROR_CODE;
  }
  if (code === 'UNAUTHENTICATED') {
    await clearAccessToken();
    redirect('/login');
  }
  return { ok: false, code };
}
