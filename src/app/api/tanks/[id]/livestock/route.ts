import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    const livestock = await prisma.livestock.findMany({
      where: { tankId },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(livestock);
  } catch (error) {
    console.error('Error fetching livestock:', error);
    return NextResponse.json({ error: 'Failed to fetch livestock' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);
    const body = await request.json();
    const { name, count } = body;

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    if (!name || typeof count !== 'number' || count < 1) {
      return NextResponse.json(
        { error: 'Invalid name or count' },
        { status: 400 }
      );
    }

    const existingTank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!existingTank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const upsertedLivestock = await prisma.livestock.upsert({
      where: { tankId_name: { tankId, name } },
      update: { count: { increment: count } },
      create: { tankId, name, count },
    });

    return NextResponse.json(upsertedLivestock);
  } catch (error) {
    console.error('Error upserting livestock:', error);
    return NextResponse.json({ error: 'Failed to upsert livestock' }, { status: 500 });
  }
}