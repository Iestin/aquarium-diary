import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(request: NextRequest, { params }: { params: { id: string; livestockId: string } }) {
  try {
    const tankId = parseInt(params.id);
    const livestockId = parseInt(params.livestockId);
    const body = await request.json();
    const { name, count } = body;

    if (isNaN(tankId) || isNaN(livestockId)) {
      return NextResponse.json(
        { error: 'Invalid tank or livestock ID' },
        { status: 400 }
      );
    }

    const tank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const existingLivestock = await prisma.livestock.findUnique({
      where: { id: livestockId },
    });

    if (!existingLivestock || existingLivestock.tankId !== tankId) {
      return NextResponse.json({ error: 'Livestock not found in this tank' }, { status: 404 });
    }

    if (!name || typeof count !== 'number' || count < 1) {
      return NextResponse.json(
        { error: 'Invalid name or count' },
        { status: 400 }
      );
    }

    const updatedLivestock = await prisma.livestock.update({
      where: { id: livestockId },
      data: { name, count },
    });

    return NextResponse.json(updatedLivestock);
  } catch (error) {
    console.error('Error updating livestock:', error);
    return NextResponse.json(
      { error: 'Failed to update livestock' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string; livestockId: string } }) {
  try {
    const tankId = parseInt(params.id);
    const livestockId = parseInt(params.livestockId);

    if (isNaN(tankId) || isNaN(livestockId)) {
      return NextResponse.json(
        { error: 'Invalid tank or livestock ID' },
        { status: 400 }
      );
    }

    const tank = await prisma.tank.findUnique({ where: { id: tankId } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const existingLivestock = await prisma.livestock.findUnique({
      where: { id: livestockId },
    });

    if (!existingLivestock || existingLivestock.tankId !== tankId) {
      return NextResponse.json({ error: 'Livestock not found in this tank' }, { status: 404 });
    }

    await prisma.livestock.delete({ where: { id: livestockId } });

    return NextResponse.json({ message: 'Livestock deleted successfully' });
  } catch (error) {
    console.error('Error deleting livestock:', error);
    return NextResponse.json(
      { error: 'Failed to delete livestock' },
      { status: 500 }
    );
  }
}