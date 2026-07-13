import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function PUT(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    // Verify auth token
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyJWT(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { questionId, answer, markedForReview } = await request.json();

    if (!questionId || answer === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Update the answer in the attempt
    await db.collection('testAttempts').updateOne(
      {
        _id: new ObjectId(params.attemptId),
        userId: new ObjectId(payload.userId),
        status: 'in_progress',
      },
      {
        $set: {
          [`answers.${questionId}`]: {
            answer,
            markedForReview: markedForReview || false,
            savedAt: new Date(),
          },
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: { questionId, answer, markedForReview },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Save answer error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    // Verify auth token
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyJWT(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();

    // Get attempt details
    const attempt = await db.collection('testAttempts').findOne({
      _id: new ObjectId(params.attemptId),
      userId: new ObjectId(payload.userId),
    });

    if (!attempt) {
      return NextResponse.json(
        { success: false, error: 'Attempt not found' },
        { status: 404 }
      );
    }

    // Get test details
    const test = await db.collection('tests').findOne({
      _id: attempt.testId,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...attempt,
          test,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get attempt error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
