import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import { isAdminEmail } from '@/lib/admin';
import { jwtVerify } from 'jose';
import { ObjectId } from 'mongodb';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret');

async function verifyAdmin() {
  const token = await getAuthToken();
  if (!token) {
    return { valid: false, error: 'Unauthorized', status: 401 };
  }

  const verified = await jwtVerify(token, JWT_SECRET);
  const email = (verified.payload as any).email;

  if (!isAdminEmail(email)) {
    return { valid: false, error: 'Admin access required', status: 403 };
  }

  return { valid: true, userId: (verified.payload as any).userId };
}

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const auth = await verifyAdmin();
    if (!auth.valid) {
      return NextResponse.json(
        { success: false, error: auth.error },
        { status: auth.status }
      );
    }

    const { db } = await connectToDatabase();
    const test = await db.collection('tests').findOne({
      _id: new ObjectId(params.testId),
    });

    if (!test) {
      return NextResponse.json(
        { success: false, error: 'Test not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: test,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Get test error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const auth = await verifyAdmin();
    if (!auth.valid) {
      return NextResponse.json(
        { success: false, error: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const { db } = await connectToDatabase();

    const result = await db.collection('tests').updateOne(
      { _id: new ObjectId(params.testId) },
      {
        $set: {
          ...body,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Test not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Test updated successfully',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Update test error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const auth = await verifyAdmin();
    if (!auth.valid) {
      return NextResponse.json(
        { success: false, error: auth.error },
        { status: auth.status }
      );
    }

    const { db } = await connectToDatabase();

    // Delete test and all associated questions
    await Promise.all([
      db.collection('tests').deleteOne({
        _id: new ObjectId(params.testId),
      }),
      db.collection('questions').deleteMany({
        testId: new ObjectId(params.testId),
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Test deleted successfully',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Delete test error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
