import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const tanks = await prisma.tank.findMany();
    return NextResponse.json(tanks);
  } catch (error) {
    console.error('Error fetching tanks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tanks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, waterType } = body;

    if (!name || !waterType) {
      return NextResponse.json(
        { error: 'Name and water type are required' },
        { status: 400 }
      );
    }

    const tank = await prisma.tank.create({
      data: {
        name,
        description: description ?? null,
        waterType,
      },
    });

    return NextResponse.json(tank, { status: 201 });
  } catch (error: any) {
    console.error('Error creating tank:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Tank with this name already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create tank' },
      { status: 500 }
    );
  }
}
