import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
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

    const { testId } = await request.json();

    if (!testId) {
      return NextResponse.json(
        { success: false, error: 'Test ID is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Check if test exists
    const test = await db
      .collection('tests')
      .findOne({ _id: new ObjectId(testId), isPublished: true });

    if (!test) {
      return NextResponse.json(
        { success: false, error: 'Test not found' },
        { status: 404 }
      );
    }

    // Create test attempt
    const attempt = {
      _id: new ObjectId(),
      userId: new ObjectId(payload.userId),
      testId: new ObjectId(testId),
      answers: {},
      score: 0,
      totalMarks: test.totalMarks,
      status: 'in_progress',
      startedAt: new Date(),
      submittedAt: null,
      timeSpent: 0,
    };

    await db.collection('testAttempts').insertOne(attempt);

    return NextResponse.json(
      {
        success: true,
        data: {
          attemptId: attempt._id.toString(),
          testId,
          startTime: attempt.startedAt,
          duration: test.duration,
          totalMarks: test.totalMarks,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Start test error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
