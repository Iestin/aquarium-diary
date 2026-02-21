import { addLivestock } from '../../lib/inventory-service';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tankId, name, count, comment } = body;

    if (!tankId || !name || typeof count !== 'number' || count <= 0) {
      return NextResponse.json(
        { error: 'Invalid input' },
        { status: 400 }
      );
    }

    const updatedInventory = addLivestock(tankId, name, count);

    return NextResponse.json(updatedInventory);
  } catch (error) {
    console.error('Error adding livestock:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}