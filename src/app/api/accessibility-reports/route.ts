import { NextRequest, NextResponse } from 'next/server';
import { createAccessibilityReport, listAccessibilityReports } from '@/data/store';
import { AccessibilityReportInputSchema } from '@/domain/schemas';

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    reports: listAccessibilityReports(),
  });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = AccessibilityReportInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const report = createAccessibilityReport(parsed.data);
    return NextResponse.json({ report }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }
}
