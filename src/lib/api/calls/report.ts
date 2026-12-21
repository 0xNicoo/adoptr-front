import 'server-only';
import type { ReportRequest } from '@/lib/report/report';
import { apiRequest } from '../api';
import { ReportReason } from '../models/report/report-reason';

export async function getReportReasons(): Promise<ReportReason[]> {
  const response = await apiRequest<ReportReason[]>('/reports/reasons');
  if (!response.data) {
    throw new Error('Los motivos de reporte no devolvieron una lista');
  }
  return response.data;
}

export async function reportPublication(body: ReportRequest): Promise<void> {
  await apiRequest<void>('/reports', 'POST', body);
}
