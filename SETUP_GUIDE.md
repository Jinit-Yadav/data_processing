# GATEPrep Setup Guide

## Prerequisites
- Node.js 18+ and pnpm installed
- MongoDB Atlas cluster set up
- Vercel account (for deployment)

## Local Development Setup

### 1. Clone and Install Dependencies
```bash
git clone <your-repo-url>
cd gateprep
pnpm install
```

### 2. Configure Environment Variables

Create `.env.local` in the project root:

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep

# JWT Configuration
JWT_SECRET=your-secure-random-secret-key

# App Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

**To generate a secure JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Start the Development Server
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

### 4. Create a Test User Account

1. Navigate to `http://localhost:3000/signup`
2. Fill in:
   - Full Name: Your Name
   - Email: your-email@example.com
   - Password: At least 8 characters
3. Click "Sign Up"
4. You'll be redirected to the dashboard

### 5. Seed the Database with Test Questions

Before students can take tests, you need to populate the database with tests and questions.

```bash
# Run the seeding script
pnpm tsx scripts/seed.ts
```

This will create:
- 4 sample GATE tests (CSE, ECE, EE, ME)
- 10 questions per test with:
  - Multiple choice options
  - Correct answers
  - Explanations
  - Difficulty levels
  - Time allocations

**Expected output:**
```
✓ Database connected
✓ 4 tests created successfully
✓ 40 questions seeded
✓ Database ready for use
```

### 6. View Available Tests

1. Log in with your test account
2. Click "Tests" in the sidebar
3. You should see the 4 GATE tests available
4. Click "Start Test" to begin an exam

## Database Schema

The application uses the following MongoDB collections:

### users
```javascript
{
  _id: ObjectId,
  email: String (unique),
  fullName: String,
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### tests
```javascript
{
  _id: ObjectId,
  title: String,
  subject: String,
  totalQuestions: Number,
  duration: Number (minutes),
  totalMarks: Number,
  negativeMarking: Number,
  sections: Array,
  createdAt: Date
}
```

### questions
```javascript
{
  _id: ObjectId,
  testId: ObjectId,
  questionNumber: Number,
  questionText: String,
  options: Array,
  correctAnswer: String,
  explanation: String,
  difficulty: String,
  section: String,
  marks: Number,
  timeAllocation: Number (seconds)
}
```

### testAttempts
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  testId: ObjectId,
  testTitle: String,
  testSubject: String,
  answers: Array,
  submittedAt: Date,
  startedAt: Date,
  endedAt: Date,
  timeSpent: Number
}
```

### analytics
```javascript
{
  _id: ObjectId,
  attemptId: ObjectId,
  userId: ObjectId,
  testId: ObjectId,
  score: Number,
  totalMarks: Number,
  percentageScore: String,
  sectionWiseAnalytics: Array,
  difficultyWiseAnalytics: Array,
  questionsAnalysis: Array,
  createdAt: Date
}
```

## Troubleshooting

### "Cannot find module" errors
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### MongoDB connection errors
1. Verify your MongoDB URI is correct
2. Check that your IP is whitelisted in MongoDB Atlas
3. Ensure the database user has proper permissions
4. Try connecting directly:
   ```bash
   mongosh "mongodb+srv://user:password@cluster.mongodb.net/"
   ```

### Port already in use
```bash
# Change the port
pnpm dev -- -p 3001
```

### Cookies not persisting
- Ensure you're not in private/incognito mode
- Check browser cookie settings
- Verify `httpOnly` is set in auth configuration

## Next Steps

1. **Add More Tests**: Extend the seed script to add more test cases
2. **Customize Questions**: Modify the seeding logic to match your GATE subjects
3. **Deploy to Vercel**: See DEPLOYMENT.md
4. **Add More Features**: 
   - Email notifications
   - Admin dashboard for test management
   - Student performance reports
   - Adaptive learning algorithms

## Support

For issues or questions:
1. Check the DEPLOYMENT.md for production setup
2. Review the IMPLEMENTATION_SUMMARY.md for architecture details
3. Check console logs for error messages

## Development Commands

```bash
# Start dev server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run type checking
pnpm typecheck

# Format code
pnpm format

# Run linting
pnpm lint

# Seed database
pnpm tsx scripts/seed.ts
```
