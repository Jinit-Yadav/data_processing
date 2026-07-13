import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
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

    // Get user's submitted attempts
    const attempts = await db
      .collection('testAttempts')
      .aggregate([
        {
          $match: {
            userId: new ObjectId(payload.userId),
            status: 'submitted',
          },
        },
        {
          $lookup: {
            from: 'tests',
            localField: 'testId',
            foreignField: '_id',
            as: 'test',
          },
        },
        {
          $unwind: '$test',
        },
        {
          $sort: { submittedAt: -1 },
        },
        {
          $project: {
            _id: 1,
            score: 1,
            totalMarks: 1,
            timeSpent: 1,
            submittedAt: 1,
            'test.title': 1,
            'test.subject': 1,
          },
        },
        {
          $limit: 20,
        },
      ])
      .toArray();

    // Get statistics
    const stats = await db
      .collection('testAttempts')
      .aggregate([
        {
          $match: {
            userId: new ObjectId(payload.userId),
            status: 'submitted',
          },
        },
        {
          $group: {
            _id: null,
            totalTests: { $sum: 1 },
            totalMarks: { $sum: '$totalMarks' },
            totalScore: { $sum: '$score' },
            avgScore: { $avg: '$score' },
          },
        },
      ])
      .toArray();

    const stat = stats[0] || {
      totalTests: 0,
      totalMarks: 0,
      totalScore: 0,
      avgScore: 0,
    };

    return NextResponse.json(
      {
        success: true,
        data: {
          attempts: attempts.map((a) => ({
            _id: a._id.toString(),
            testTitle: a.test.title,
            testSubject: a.test.subject,
            score: a.score,
            totalMarks: a.totalMarks,
            percentageScore: ((a.score / a.totalMarks) * 100).toFixed(1),
            timeSpent: Math.floor(a.timeSpent / 60),
            submittedAt: a.submittedAt,
          })),
          stats: {
            totalTests: stat.totalTests,
            avgScore: (stat.avgScore || 0).toFixed(2),
            totalScore: stat.totalScore,
            totalMarks: stat.totalMarks,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get history error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
