import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';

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

    // Get attempt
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

    // Get analytics
    const analytics = await db.collection('analytics').findOne({
      attemptId: new ObjectId(params.attemptId),
      userId: new ObjectId(payload.userId),
    });

    // Get test
    const test = await db.collection('tests').findOne({
      _id: attempt.testId,
    });

    // Get questions for review
    const questions = await db
      .collection('questions')
      .find({ testId: attempt.testId })
      .toArray();

    return NextResponse.json(
      {
        success: true,
        data: {
          attempt: {
            score: attempt.score,
            totalMarks: attempt.totalMarks,
            status: attempt.status,
            submittedAt: attempt.submittedAt,
            timeSpent: attempt.timeSpent,
          },
          test: {
            title: test?.title,
            duration: test?.duration,
          },
          analytics: analytics || {},
          questions: questions.map((q) => ({
            _id: q._id.toString(),
            questionNumber: q.questionNumber,
            question: q.question,
            correctAnswer: q.correctAnswer,
            userAnswer: attempt.answers[q._id.toString()]?.answer,
            marks: q.marks,
            explanation: q.explanation,
            difficulty: q.difficulty,
          })),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get analytics error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
