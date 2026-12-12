import { NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    service: 'wissenskern-de',
    version: '1.0.0',
    pdfEngine: 'pdf-lib + StructTreeRoot PDF/UA-1',
    accessibilityStandard: 'BITV 2.0 / WCAG 2.1 AA',
    timestamp: new Date().toISOString(),
  });
}
