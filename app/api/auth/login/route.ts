import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import {
  comparePasswords,
  generateJWT,
  generateRefreshToken,
  setAuthCookies,
} from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { API_ERRORS } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    const { db } = await connectToDatabase();

    // Find user
    const user = await db
      .collection('users')
      .findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: API_ERRORS.INVALID_CREDENTIALS,
        },
        { status: 401 }
      );
    }

    // Compare password
    const passwordMatch = await comparePasswords(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        {
          success: false,
          error: API_ERRORS.INVALID_CREDENTIALS,
        },
        { status: 401 }
      );
    }

    // Update lastLogin
    await db.collection('users').updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } }
    );

    const userId = user._id.toString();

    // Generate tokens
    const token = generateJWT({
      userId,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId,
      email: user.email,
      role: user.role,
    });

    // Set cookies
    await setAuthCookies(token, refreshToken);

    return NextResponse.json(
      {
        success: true,
        data: {
          userId,
          email: user.email,
          fullName: user.fullName,
          token,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[v0] Login error:', errorMessage);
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
