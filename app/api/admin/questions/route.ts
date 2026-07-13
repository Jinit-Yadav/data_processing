import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import { isAdminEmail } from '@/lib/admin';
import { jwtVerify } from 'jose';
import { ObjectId } from 'mongodb';
import { z } from 'zod';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret');

const optionSchema = z.object({
  text: z.string().optional(),
  imageUrl: z.string().url().optional(),
  isCorrect: z.boolean(),
});

const createQuestionSchema = z.object({
  testId: z.string(),
  sectionIndex: z.number().int().nonnegative(),
  questionText: z.string().min(5),
  questionImageUrl: z.string().url().optional(),
  questionType: z.enum(['mcq', 'numerical']).default('mcq'),
  options: z.array(optionSchema).min(2),
  correctAnswer: z.union([z.number(), z.string()]),
  solutionText: z.string().optional(),
  solutionImageUrls: z.array(z.string().url()).optional(),
  explanationText: z.string().optional(),
  difficultyLevel: z.enum(['easy', 'medium', 'hard']).default('medium'),
});

export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const verified = await jwtVerify(token, JWT_SECRET);
    const email = (verified.payload as any).email;

    if (!isAdminEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createQuestionSchema.parse(body);

    const { db } = await connectToDatabase();

    // Verify test exists
    const test = await db.collection('tests').findOne({
      _id: new ObjectId(validatedData.testId),
    });

    if (!test) {
      return NextResponse.json(
        { success: false, error: 'Test not found' },
        { status: 404 }
      );
    }

    const result = await db.collection('questions').insertOne({
      _id: new ObjectId(),
      testId: new ObjectId(validatedData.testId),
      ...validatedData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Update question count in test
    await db.collection('tests').updateOne(
      { _id: new ObjectId(validatedData.testId) },
      { $inc: { questionCount: 1 } }
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          _id: result.insertedId.toString(),
          ...validatedData,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Create question error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const verified = await jwtVerify(token, JWT_SECRET);
    const email = (verified.payload as any).email;

    if (!isAdminEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const testId = searchParams.get('testId');

    if (!testId) {
      return NextResponse.json(
        { success: false, error: 'testId required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const questions = await db
      .collection('questions')
      .find({ testId: new ObjectId(testId) })
      .sort({ sectionIndex: 1, _id: 1 })
      .toArray();

    return NextResponse.json({
      success: true,
      data: questions,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Get questions error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
