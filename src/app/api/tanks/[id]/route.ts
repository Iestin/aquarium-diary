import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid tank ID' }, { status: 400 });
    }

    const tank = await prisma.tank.findUnique({ where: { id } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    return NextResponse.json(tank);
  } catch (error) {
    console.error('Error fetching tank:', error);
    return NextResponse.json({ error: 'Failed to fetch tank' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { name, description, waterType } = body;

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid tank ID' },
        { status: 400 }
      );
    }

    const existing = await prisma.tank.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const updatedTank = await prisma.tank.update({
      where: { id },
      data: {
        name,
        description: description ?? null,
        waterType,
      },
    });

    return NextResponse.json(updatedTank);
  } catch (error: any) {
    console.error('Error updating tank:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Tank with this name already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update tank' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid tank ID' },
        { status: 400 }
      );
    }

    const existing = await prisma.tank.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    await prisma.tank.delete({ where: { id } });

    return NextResponse.json({ message: 'Tank deleted successfully' });
  } catch (error) {
    console.error('Error deleting tank:', error);
    return NextResponse.json(
      { error: 'Failed to delete tank' },
      { status: 500 }
    );
  }
}
