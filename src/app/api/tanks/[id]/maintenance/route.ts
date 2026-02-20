import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tankId = parseInt(params.id);
    const body = await request.json();
    const type: string | undefined = body.type;
    const speciesName: string | undefined = body.speciesName;
    const count: number = typeof body.count === 'number' ? body.count : 1;
    const description: string | undefined = body.description;

    if (isNaN(tankId)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    if (!type) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const tank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    if (type === 'addition' && speciesName) {
      if (typeof count !== 'number' || count < 1) {
        return NextResponse.json({ error: 'Invalid count' }, { status: 400 });
      }

      const maintenanceEvent = await prisma.$transaction(async (tx) => {
        const event = await tx.maintenanceEvent.create({
          data: { tankId, type, speciesName, count, description },
        });

        const allLivestock = await tx.livestock.findMany({ where: { tankId } });
        const match = allLivestock.find(
          (l) => l.name.toLowerCase() === speciesName.toLowerCase()
        );

        if (match) {
          await tx.livestock.update({
            where: { id: match.id },
            data: { count: match.count + count },
          });
        } else {
          await tx.livestock.create({
            data: { tankId, name: speciesName, count },
          });
        }

        return event;
      });

      return NextResponse.json(maintenanceEvent, { status: 201 });
    }

    const maintenanceEvent = await prisma.maintenanceEvent.create({
      data: { tankId, type, description, ...(speciesName && { speciesName }), ...(body.count !== undefined && { count }) },
    });

    return NextResponse.json(maintenanceEvent, { status: 201 });
  } catch (error) {
    console.error('Error creating maintenance event:', error);
    return NextResponse.json({ error: 'Failed to create maintenance event' }, { status: 500 });
  }
}
