import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    const entries = await prisma.waterParameter.findMany({
      where: { tankId },
      orderBy: { loggedAt: 'desc' },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error('Error fetching water parameters:', error);
    return NextResponse.json({ error: 'Failed to fetch water parameters' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    const tank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const body = await request.json();

    const floatFields = [
      'ph', 'temperature', 'ammonia', 'nitrite', 'nitrate',
      'gh', 'kh', 'salinity', 'calcium', 'alkalinity', 'magnesium',
    ] as const;

    const data: Prisma.WaterParameterUncheckedCreateInput = {
      tankId,
      loggedAt: body.loggedAt ? new Date(body.loggedAt) : new Date(),
    };

    if (body.comment !== undefined && body.comment !== '') {
      data.comment = String(body.comment);
    }

    for (const field of floatFields) {
      if (body[field] !== undefined && body[field] !== '') {
        const val = parseFloat(body[field]);
        if (!isNaN(val)) {
          (data as Record<string, unknown>)[field] = val;
        }
      }
    }

    const entry = await prisma.waterParameter.create({ data });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Error creating water parameter entry:', error);
    return NextResponse.json({ error: 'Failed to create water parameter entry' }, { status: 500 });
  }
}
