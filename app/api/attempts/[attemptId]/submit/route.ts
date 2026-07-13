import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { EXAM_CONFIG } from '@/lib/constants';

export async function POST(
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

    // Get the attempt
    const attempt = await db.collection('testAttempts').findOne({
      _id: new ObjectId(params.attemptId),
      userId: new ObjectId(payload.userId),
      status: 'in_progress',
    });

    if (!attempt) {
      return NextResponse.json(
        { success: false, error: 'Attempt not found or already submitted' },
        { status: 404 }
      );
    }

    // Get test and questions
    const test = await db.collection('tests').findOne({
      _id: attempt.testId,
    });

    const questions = await db
      .collection('questions')
      .find({ testId: attempt.testId })
      .toArray();

    // Calculate score
    let totalScore = 0;
    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unattempted = 0;

    const questionWiseAnalysis = questions.map((question) => {
      const userAnswer = attempt.answers[question._id.toString()];
      const isCorrect =
        userAnswer && userAnswer.answer === question.correctAnswer;

      if (!userAnswer) {
        unattempted++;
      } else if (isCorrect) {
        correctAnswers++;
        totalScore += question.marks;
      } else {
        incorrectAnswers++;
        totalScore += EXAM_CONFIG.MARKS_CONFIG.INCORRECT;
      }

      return {
        questionId: question._id.toString(),
        isCorrect: !!isCorrect,
        markedForReview: userAnswer?.markedForReview || false,
      };
    });

    // Calculate section-wise score
    const sectionWiseScore: Record<
      string,
      { obtained: number; total: number; questions: string[] }
    > = {};
    questions.forEach((question) => {
      const section = question.sectionId;
      if (!sectionWiseScore[section]) {
        sectionWiseScore[section] = { obtained: 0, total: 0, questions: [] };
      }

      sectionWiseScore[section].total += question.marks;
      sectionWiseScore[section].questions.push(question._id.toString());

      const userAnswer = attempt.answers[question._id.toString()];
      if (userAnswer && userAnswer.answer === question.correctAnswer) {
        sectionWiseScore[section].obtained += question.marks;
      } else if (userAnswer) {
        sectionWiseScore[section].obtained +=
          EXAM_CONFIG.MARKS_CONFIG.INCORRECT;
      }
    });

    // Calculate difficulty-wise score
    const difficultyWiseScore: Record<
      string,
      { obtained: number; total: number }
    > = {
      easy: { obtained: 0, total: 0 },
      medium: { obtained: 0, total: 0 },
      hard: { obtained: 0, total: 0 },
    };

    questions.forEach((question) => {
      const difficulty = question.difficulty;
      difficultyWiseScore[difficulty].total += question.marks;

      const userAnswer = attempt.answers[question._id.toString()];
      if (userAnswer && userAnswer.answer === question.correctAnswer) {
        difficultyWiseScore[difficulty].obtained += question.marks;
      } else if (userAnswer) {
        difficultyWiseScore[difficulty].obtained +=
          EXAM_CONFIG.MARKS_CONFIG.INCORRECT;
      }
    });

    const timeSpent = Math.floor(
      (Date.now() - attempt.startedAt.getTime()) / 1000
    );

    // Update attempt with submission
    await db.collection('testAttempts').updateOne(
      { _id: new ObjectId(params.attemptId) },
      {
        $set: {
          status: 'submitted',
          submittedAt: new Date(),
          score: Math.max(0, totalScore),
          timeSpent,
        },
      }
    );

    // Create analytics record
    const analytics = {
      _id: new ObjectId(),
      userId: new ObjectId(payload.userId),
      testId: attempt.testId,
      attemptId: new ObjectId(params.attemptId),
      sectionWiseScore: Object.fromEntries(
        Object.entries(sectionWiseScore).map(([section, data]) => [
          section,
          { obtained: data.obtained, total: data.total },
        ])
      ),
      difficultyWiseScore,
      questionWiseAnalysis,
      stats: {
        correctAnswers,
        incorrectAnswers,
        unattempted,
        totalQuestions: questions.length,
      },
      createdAt: new Date(),
    };

    await db.collection('analytics').insertOne(analytics);

    return NextResponse.json(
      {
        success: true,
        data: {
          attemptId: params.attemptId,
          score: Math.max(0, totalScore),
          totalMarks: test.totalMarks,
          percentageScore: (
            (Math.max(0, totalScore) / test.totalMarks) *
            100
          ).toFixed(2),
          stats: {
            correctAnswers,
            incorrectAnswers,
            unattempted,
          },
          timeSpent,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Submit test error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
