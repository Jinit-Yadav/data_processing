export const EXAM_CONFIG = {
  SECTION_TIME: {
    GENERAL_APTITUDE: 15, // minutes
    TECHNICAL: 90,
  },
  MARKS_CONFIG: {
    CORRECT: 1,
    INCORRECT: -0.33,
    UNMARKED: 0,
  },
  QUESTION_STATES: {
    UNANSWERED: 'white',
    ANSWERED: 'green',
    MARKED_FOR_REVIEW: 'yellow',
    MARKED_NOT_VISITED: 'red',
  },
};

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'] as const;

export const TEST_STATUS = {
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  GRADED: 'graded',
} as const;

export const USER_ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
} as const;

export const API_ERRORS = {
  UNAUTHORIZED: 'Unauthorized',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User already exists',
  USER_NOT_FOUND: 'User not found',
  INVALID_TOKEN: 'Invalid or expired token',
  TEST_NOT_FOUND: 'Test not found',
  ATTEMPT_NOT_FOUND: 'Attempt not found',
  FORBIDDEN: 'Access forbidden',
} as const;
