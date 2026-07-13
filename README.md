# GATEPrep - GATE Exam Preparation Platform

A comprehensive online GATE exam preparation platform with real-time test simulations, analytics, and performance tracking.

## Features

### Core Features
- **User Authentication**: Secure JWT-based authentication with password hashing
- **Exam Simulation**: Full-length mock tests with real-time timer and section management
- **Question Palette**: Interactive question navigation with color-coded status (answered, marked for review, unanswered)
- **Real-time Answer Saving**: Debounced auto-save of answers during exam
- **Instant Results**: Immediate score calculation and performance breakdown
- **Detailed Analytics**: Section-wise, difficulty-wise, and question-wise performance analysis
- **Performance Tracking**: Dashboard with historical data and progress metrics
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

### Technical Stack
- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Next.js API Routes
- **Database**: MongoDB with proper indexing
- **UI Components**: shadcn/ui, Tailwind CSS
- **Charts**: Recharts for data visualization
- **Authentication**: JWT with httpOnly cookies

## Setup Instructions

### Prerequisites
- Node.js 18+ and pnpm
- MongoDB instance (local or MongoDB Atlas)

### 1. Environment Configuration

Create a `.env.local` file in the project root:

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gateprep

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production

# App Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Seed Sample Data

```bash
pnpm ts-node scripts/seed.ts
```

This creates sample tests and questions in the database.

### 4. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: string (unique),
  password: string (hashed),
  fullName: string,
  role: enum["student", "admin"],
  createdAt: timestamp,
  lastLogin: timestamp
}
```

### Tests Collection
```javascript
{
  _id: ObjectId,
  title: string,
  description: string,
  duration: number (minutes),
  totalMarks: number,
  subject: string,
  difficulty: enum["easy", "medium", "hard"],
  sections: [{ name: string, questionCount: number, timeAllotted: number }],
  questions: ObjectId[],
  isPublished: boolean,
  createdAt: timestamp
}
```

### Questions Collection
```javascript
{
  _id: ObjectId,
  testId: ObjectId,
  sectionId: string,
  questionNumber: number,
  question: string,
  type: enum["single", "multiple"],
  options: [{ label: string, value: string }],
  correctAnswer: string,
  marks: number,
  explanation: string,
  subject: string,
  difficulty: enum["easy", "medium", "hard"]
}
```

### TestAttempts Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  testId: ObjectId,
  answers: { [questionId]: { answer: string, markedForReview: boolean } },
  score: number,
  totalMarks: number,
  status: enum["in_progress", "submitted"],
  startedAt: timestamp,
  submittedAt: timestamp,
  timeSpent: number (seconds)
}
```

### Analytics Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  testId: ObjectId,
  attemptId: ObjectId,
  sectionWiseScore: { [section]: { obtained: number, total: number } },
  difficultyWiseScore: { easy: {...}, medium: {...}, hard: {...} },
  questionWiseAnalysis: [{ questionId, isCorrect, markedForReview }],
  stats: { correctAnswers, incorrectAnswers, unattempted, totalQuestions }
}
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Tests
- `GET /api/tests` - Get all published tests
- `GET /api/tests/[testId]` - Get specific test with questions

### Attempts
- `POST /api/attempts` - Start a test (create new attempt)
- `GET /api/attempts/[attemptId]` - Get attempt details
- `PUT /api/attempts/[attemptId]` - Save answer to a question
- `POST /api/attempts/[attemptId]/submit` - Submit test and calculate score

### Analytics
- `GET /api/analytics/[attemptId]` - Get detailed analytics for an attempt
- `GET /api/history` - Get user's test history and statistics

## Deployment

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET`
3. Deploy with automatic deployments on push

### Production Checklist
- [ ] Update `JWT_SECRET` with a strong random string
- [ ] Configure production MongoDB URI
- [ ] Enable HTTPS
- [ ] Set `NODE_ENV=production`
- [ ] Configure domain in Vercel
- [ ] Set up monitoring and error tracking
- [ ] Test auth flow end-to-end
- [ ] Verify database indexes

## File Structure

```
app/
├── (auth)/
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   └── layout.tsx
├── (protected)/
│   ├── dashboard/page.tsx
│   ├── tests/page.tsx
│   ├── exam/[attemptId]/page.tsx
│   ├── results/[attemptId]/page.tsx
│   └── profile/page.tsx
├── api/
│   ├── auth/
│   ├── tests/
│   ├── attempts/
│   ├── analytics/
│   └── history/
└── layout.tsx

components/
├── auth/
├── exam/
├── dashboard/
├── shared/
└── ui/

lib/
├── db.ts
├── auth.ts
├── validators.ts
├── constants.ts
└── api-client.ts
```

## Key Features Implementation

### Real-time Timer
- Countdown timer with section-wise time tracking
- Auto-submit on time up
- Visual warnings at 5 minutes and 1 minute remaining

### Question Palette
- Color-coded question status:
  - White: Unanswered
  - Green: Answered
  - Yellow: Marked for review
  - Red: Marked but unanswered
- Quick navigation between questions

### Score Calculation
- Positive marks for correct answers
- Negative marking (-0.33 per wrong answer - configurable)
- Section-wise score breakdown
- Difficulty-wise performance analysis

### Analytics Dashboard
- Pie charts for answer distribution
- Bar charts for difficulty-wise performance
- Performance progress tracking
- Detailed question review with explanations

## Troubleshooting

### MongoDB Connection Issues
- Verify `MONGODB_URI` format
- Check IP whitelist in MongoDB Atlas
- Ensure database and collections exist

### Auth Token Expiration
- Clear browser cookies and re-login
- Tokens are set with httpOnly flag for security
- Refresh token rotation happens automatically

### Exam Timer Issues
- Clear browser cache if timer appears stuck
- Timer syncs with server time on each page load
- Auto-submit triggers 5 seconds before time expires

## Future Enhancements

- [ ] Admin panel for question and test creation
- [ ] Difficulty levels and adaptive testing
- [ ] Leaderboards and rankings
- [ ] Video explanations for questions
- [ ] Mock test series with different patterns
- [ ] AI-powered performance recommendations
- [ ] Mobile app (React Native)
- [ ] Payment/subscription system
- [ ] Live proctoring
- [ ] Community forums

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the database schema
3. Check API logs for errors
4. Contact support at support@gateprep.com

---

**Built with Next.js 16, React 19, and MongoDB**
