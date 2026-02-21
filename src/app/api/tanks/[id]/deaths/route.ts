import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const tankId = parseInt(params.id);
  if (isNaN(tankId)) {
    return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
  }

  const deaths = await prisma.deathEvent.findMany({
    where: { tankId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(deaths);
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);
    const body = await request.json();
    const speciesName: string | undefined = body.speciesName;
    const count: number = typeof body.count === 'number' ? body.count : 1;
    const description: string | undefined = body.description;

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    if (isNaN(count) || count < 1) {
      return NextResponse.json({ error: 'Invalid count' }, { status: 400 });
    }

    const tank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    if (speciesName) {
      const deathEvent = await prisma.$transaction(async (tx) => {
        const allLivestock = await tx.livestock.findMany({ where: { tankId } });
        const match = allLivestock.find(
          (l) => l.name.toLowerCase() === speciesName.toLowerCase()
        );

        if (match && count > match.count) {
          const err = new Error(
            `Cannot log ${count} deaths: only ${match.count} of "${speciesName}" are currently recorded`
          ) as Error & { status: number };
          err.status = 422;
          throw err;
        }

        const event = await tx.deathEvent.create({
          data: { tankId, speciesName, count, description },
        });

        if (match) {
          const newCount = match.count - count;
          if (newCount <= 0) {
            await tx.livestock.delete({ where: { id: match.id } });
          } else {
            await tx.livestock.update({
              where: { id: match.id },
              data: { count: newCount },
            });
          }
        }

        return event;
      });

      return NextResponse.json(deathEvent, { status: 201 });
    }

    const deathEvent = await prisma.deathEvent.create({
      data: { tankId, count, description },
    });

    return NextResponse.json(deathEvent, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error as Error & { status?: number }).status === 422) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error('Error creating death event:', error);
    return NextResponse.json({ error: 'Failed to create death event' }, { status: 500 });
  }
}
