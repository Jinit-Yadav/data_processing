import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } }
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

    // Get test details
    const test = await db.collection('tests').findOne({
      _id: new ObjectId(params.testId),
      isPublished: true,
    });

    if (!test) {
      return NextResponse.json(
        { success: false, error: 'Test not found' },
        { status: 404 }
      );
    }

    // Get questions for this test
    const questions = await db
      .collection('questions')
      .find({ testId: new ObjectId(params.testId) })
      .sort({ questionNumber: 1 })
      .toArray();

    return NextResponse.json(
      {
        success: true,
        data: {
          ...test,
          questions,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get test error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
