import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const answerSchema = z.object({
  questionId: z.string(),
  answer: z.string(),
  markedForReview: z.boolean().default(false),
});

export const submitTestSchema = z.object({
  attemptId: z.string(),
  answers: z.record(z.object({
    answer: z.string(),
    markedForReview: z.boolean(),
  })),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
export type AnswerInput = z.infer<typeof answerSchema>;
export type SubmitTestInput = z.infer<typeof submitTestSchema>;
