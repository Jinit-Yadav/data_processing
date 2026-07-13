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

  return { valid: true };
}

export async function GET(
  request: NextRequest,
  { params }: { params: { questionId: string } }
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
    const question = await db.collection('questions').findOne({
      _id: new ObjectId(params.questionId),
    });

    if (!question) {
      return NextResponse.json(
        { success: false, error: 'Question not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: question,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Get question error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { questionId: string } }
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

    const result = await db.collection('questions').updateOne(
      { _id: new ObjectId(params.questionId) },
      {
        $set: {
          ...body,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Question not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Question updated successfully',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Update question error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { questionId: string } }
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

    // Get question to find test ID
    const question = await db.collection('questions').findOne({
      _id: new ObjectId(params.questionId),
    });

    if (!question) {
      return NextResponse.json(
        { success: false, error: 'Question not found' },
        { status: 404 }
      );
    }

    // Delete question
    await db.collection('questions').deleteOne({
      _id: new ObjectId(params.questionId),
    });

    // Decrement question count in test
    await db.collection('tests').updateOne(
      { _id: question.testId },
      { $inc: { questionCount: -1 } }
    );

    return NextResponse.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Delete question error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
