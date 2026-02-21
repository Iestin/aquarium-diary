import { NextRequest, NextResponse } from 'next/server';
import prisma from '../../../../lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const tankId = parseInt(params.id);

  if (isNaN(tankId)) {
    return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
  }

  try {
    const logEntries = await prisma.logEntry.findMany({
      where: { tankId },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(logEntries);
  } catch (error) {
    console.error('Error fetching log entries:', error);
    return NextResponse.json({ error: 'Failed to fetch log entries' }, { status: 500 });
  }
}