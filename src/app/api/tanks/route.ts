import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '../../../lib/db';

const querySchema = z.object({
  tankId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const parsed = querySchema.parse(Object.fromEntries(searchParams));

    const events = await prisma.maintenanceEvent.findMany({
      where: {
        ...(parsed.tankId && { tankId: parseInt(parsed.tankId, 10) }),
        ...(parsed.startDate || parsed.endDate
          ? {
              createdAt: {
                ...(parsed.startDate && { gte: new Date(parsed.startDate) }),
                ...(parsed.endDate && { lte: new Date(parsed.endDate) }),
              },
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(events);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid query parameters' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
