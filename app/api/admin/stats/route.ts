import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import { isAdminEmail } from '@/lib/admin';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'secret');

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

    const [
      totalTests,
      totalQuestions,
      totalStudents,
      publishedTests,
    ] = await Promise.all([
      db.collection('tests').countDocuments(),
      db.collection('questions').countDocuments(),
      db.collection('users').countDocuments({ role: 'student' }),
      db.collection('tests').countDocuments({ isPublished: true }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalTests,
        totalQuestions,
        totalStudents,
        publishedTests,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Get stats error:', errorMessage);

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
