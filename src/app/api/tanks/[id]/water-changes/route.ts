import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    const entries = await prisma.waterChange.findMany({
      where: { tankId },
      orderBy: { dateTime: 'desc' },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error('Error fetching water changes:', error);
    return NextResponse.json({ error: 'Failed to fetch water changes' }, { status: 500 });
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

    const data: Prisma.WaterChangeUncheckedCreateInput = {
      tankId,
      percentage: parseFloat(body.percentage),
      dateTime: body.dateTime ? new Date(body.dateTime) : new Date(),
    };

    if (body.comment !== undefined && body.comment !== '') {
      data.comment = String(body.comment);
    }

    const entry = await prisma.waterChange.create({ data });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Error creating water change entry:', error);
    return NextResponse.json({ error: 'Failed to create water change entry' }, { status: 500 });
  }
}