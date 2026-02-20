import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid tank ID' },
        { status: 400 }
      );
    }

    const tank = await prisma.tank.findUnique({ where: { id } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    const livestock = await prisma.livestock.findMany({
      where: { tankId: id },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(livestock);
  } catch (error) {
    console.error('Error fetching livestock:', error);
    return NextResponse.json(
      { error: 'Failed to fetch livestock' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { name, count } = body;

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid tank ID' },
        { status: 400 }
      );
    }

    const tank = await prisma.tank.findUnique({ where: { id } });
    if (!tank) {
      return NextResponse.json({ error: 'Tank not found' }, { status: 404 });
    }

    if (!name || typeof count !== 'number' || count < 1) {
      return NextResponse.json(
        { error: 'Invalid name or count' },
        { status: 400 }
      );
    }

    const existingLivestock = await prisma.livestock.findUnique({
      where: { tankId_name: { tankId: id, name } },
    });

    if (existingLivestock) {
      const updatedLivestock = await prisma.livestock.update({
        where: { id: existingLivestock.id },
        data: { count: existingLivestock.count + count },
      });
      return NextResponse.json(updatedLivestock);
    }

    const newLivestock = await prisma.livestock.create({
      data: {
        name,
        count,
        tankId: id,
      },
    });

    return NextResponse.json(newLivestock);
  } catch (error) {
    console.error('Error adding livestock:', error);
    return NextResponse.json(
      { error: 'Failed to add livestock' },
      { status: 500 }
    );
  }
}