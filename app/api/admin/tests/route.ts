import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import { isAdminEmail } from '@/lib/admin';
import { jwtVerify } from 'jose';
import { ObjectId } from 'mongodb';
import { z } from 'zod';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret');

const createTestSchema = z.object({
  title: z.string().min(3).max(200),
  subject: z.string().min(3).max(100),
  description: z.string().optional(),
  totalTime: z.number().positive().int(), // in minutes
  totalMarks: z.number().positive(),
  sections: z.array(
    z.object({
      name: z.string().min(2),
      timeLimit: z.number().positive().int(), // in minutes
      marksPerQuestion: z.number().positive(),
      totalQuestions: z.number().positive().int(),
    })
  ),
  isPublished: z.boolean().default(false),
  imageUrl: z.string().url().optional(),
});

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

    const { db } = await connectToDatabase();

    const tests = await db
      .collection('tests')
      .find({})
      .project({
        _id: 1,
        title: 1,
        subject: 1,
        totalMarks: 1,
        totalTime: 1,
        isPublished: 1,
        createdAt: 1,
        questionCount: 1,
      })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      data: tests,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Get tests error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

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
    const userId = (verified.payload as any).userId;

    if (!isAdminEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createTestSchema.parse(body);

    const { db } = await connectToDatabase();

    const result = await db.collection('tests').insertOne({
      _id: new ObjectId(),
      ...validatedData,
      createdBy: new ObjectId(userId),
      questionCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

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
    console.error('[v0] Create test error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
