import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import {
  hashPassword,
  generateJWT,
  generateRefreshToken,
  setAuthCookies,
} from '@/lib/auth';
import { isAdminEmail } from '@/lib/admin';
import { signupSchema } from '@/lib/validators';
import { API_ERRORS } from '@/lib/constants';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = signupSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { email, password, fullName } = validation.data;

    const { db } = await connectToDatabase();

    // Check if user already exists
    const existingUser = await db
      .collection('users')
      .findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: API_ERRORS.USER_EXISTS,
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Determine role based on email
    const userRole = isAdminEmail(email) ? 'admin' : 'student';

    // Create user
    const result = await db.collection('users').insertOne({
      _id: new ObjectId(),
      email: email.toLowerCase(),
      password: hashedPassword,
      fullName,
      role: userRole,
      createdAt: new Date(),
      lastLogin: new Date(),
    });

    const userId = result.insertedId.toString();

    // Generate tokens
    const token = generateJWT({
      userId,
      email: email.toLowerCase(),
      role: userRole,
    });

    const refreshToken = generateRefreshToken({
      userId,
      email: email.toLowerCase(),
      role: userRole,
    });

    // Set cookies
    await setAuthCookies(token, refreshToken);

    return NextResponse.json(
      {
        success: true,
        data: {
          userId,
          email: email.toLowerCase(),
          fullName,
          token,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Signup error:', errorMessage);
    console.error('[v0] Full error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    );
  }
}
