import { NextRequest, NextResponse } from 'next/server';
import { FilterCleaningLog, createFilterCleaningLog, getFilterCleaningLogsByTank } from '@/models/filter_cleaning_log';

export async function POST(request: NextRequest) {
  const body = await request.json() as Partial<FilterCleaningLog>;
  
  if (!body.tankId) {
    return NextResponse.json({ error: 'Tank ID is required' }, { status: 400 });
  }

  const log: FilterCleaningLog = {
    tankId: body.tankId,
    dateTime: new Date(),
    comment: body.comment || undefined,
  };

  try {
    await createFilterCleaningLog(log);
    return NextResponse.json({ message: 'Filter cleaning log created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating filter cleaning log:', error);
    return NextResponse.json({ error: 'Failed to create filter cleaning log' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tankId = parseInt(searchParams.get('tankId') || '', 10);

  if (!tankId) {
    return NextResponse.json({ error: 'Tank ID is required' }, { status: 400 });
  }

  try {
    const logs = await getFilterCleaningLogsByTank(tankId);
    return NextResponse.json(logs, { status: 200 });
  } catch (error) {
    console.error('Error fetching filter cleaning logs:', error);
    return NextResponse.json({ error: 'Failed to fetch filter cleaning logs' }, { status: 500 });
  }
}