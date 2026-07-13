# GATEPrep Quick Start Guide

Get up and running with GATEPrep in 5 minutes.

## Option 1: Quick Local Setup (MongoDB Local)

### Prerequisites
- Node.js 18+
- pnpm
- MongoDB (local or Atlas)

### Steps

```bash
# 1. Install dependencies
pnpm install

# 2. Create .env.local
echo "MONGODB_URI=mongodb://localhost:27017/gateprep
JWT_SECRET=dev-secret-key-change-in-production
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development" > .env.local

# 3. Start MongoDB (if local)
mongod

# 4. In another terminal, seed sample data
pnpm ts-node scripts/seed.ts

# 5. Start dev server
pnpm dev
```

Visit http://localhost:3000

---

## Option 2: Quick Cloud Setup (MongoDB Atlas)

### Steps

1. **Create MongoDB Atlas Account**
   - Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for free account
   - Create a free cluster

2. **Get Connection String**
   - Click "Connect"
   - Copy connection string
   - Save your username/password

3. **Configure Environment**
   ```bash
   # Create .env.local
   echo "MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gateprep?retryWrites=true&w=majority
   JWT_SECRET=$(openssl rand -base64 32)
   NEXT_PUBLIC_API_URL=http://localhost:3000
   NODE_ENV=development" > .env.local
   ```

4. **Run Locally**
   ```bash
   pnpm install
   pnpm ts-node scripts/seed.ts
   pnpm dev
   ```

---

## Test Credentials

After seeding, use these to login:

**Email:** `student@example.com`  
**Password:** `password123`

---

## Key Routes

| Route | Purpose |
|-------|---------|
| `/login` | Login page |
| `/signup` | Sign up page |
| `/dashboard` | Main dashboard |
| `/tests` | Browse available tests |
| `/exam/[attemptId]` | Take a test |
| `/results` | View all results |
| `/results/[attemptId]` | Detailed result page |
| `/profile` | User profile |

---

## Database Seeding

The seed script creates:
- 1 full GATE mock test
- 4 sample questions (mix of difficulty levels)
- Proper test structure with sections

To add more tests/questions, edit `scripts/seed.ts` and run again.

---

## API Quick Reference

### Authentication
```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","fullName":"John Doe"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Logout
curl -X POST http://localhost:3000/api/auth/logout
```

### Tests
```bash
# Get all tests
curl http://localhost:3000/api/tests

# Get specific test
curl http://localhost:3000/api/tests/[testId]

# Start test
curl -X POST http://localhost:3000/api/attempts \
  -H "Content-Type: application/json" \
  -d '{"testId":"[testId]"}'

# Submit test
curl -X POST http://localhost:3000/api/attempts/[attemptId]/submit
```

---

## Troubleshooting

### "Cannot connect to MongoDB"
- Ensure MongoDB is running: `mongod` or check MongoDB Atlas status
- Check `MONGODB_URI` in `.env.local`
- Verify IP whitelist (Atlas only)

### "Port 3000 already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### "Seed script failed"
- Ensure MongoDB is running
- Check database permissions
- Try dropping collections first: `db.tests.deleteMany({})`

### "Auth not working"
- Clear browser cookies
- Check `.env.local` has `JWT_SECRET` set
- Verify cookies are being sent in requests

---

## Next Steps

1. **Explore the Codebase**
   - Check `app/` for pages and routes
   - Check `components/` for UI components
   - Check `lib/` for utilities and database logic

2. **Customize**
   - Add more tests in MongoDB
   - Modify exam duration in `lib/constants.ts`
   - Adjust marking scheme

3. **Deploy**
   - Push to GitHub
   - Connect to Vercel
   - See `DEPLOYMENT.md` for detailed instructions

4. **Extend Features**
   - Admin panel for test creation
   - More question types
   - Performance recommendations
   - Student rankings

---

## Project Structure

```
gateprep/
├── app/                 # Next.js pages and API routes
├── components/          # React components
├── lib/                 # Utilities, auth, DB
├── scripts/             # Database seeding
├── public/              # Static assets
├── .env.local          # Environment variables
├── README.md           # Full documentation
├── DEPLOYMENT.md       # Deployment guide
└── QUICKSTART.md       # This file
```

---

## Common Tasks

### Add a New Test

1. Connect to MongoDB
2. Insert test document:
```javascript
db.tests.insertOne({
  title: "GATE 2024 Mock Test 2",
  description: "Full length mock test",
  duration: 180,
  totalMarks: 100,
  subject: "Computer Science",
  difficulty: "medium",
  sections: [
    { name: "General Aptitude", questionCount: 10, timeAllotted: 15 },
    { name: "Technical", questionCount: 55, timeAllotted: 165 }
  ],
  isPublished: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### View Test Attempts

```bash
# Connect to MongoDB
mongosh --uri="your-connection-string"

# See all attempts
use gateprep
db.testAttempts.find().pretty()

# See specific user's attempts
db.testAttempts.find({userId: ObjectId("user-id")}).pretty()

# See analytics
db.analytics.find().pretty()
```

---

## Performance Tips

- Exams auto-save answers every 2-3 seconds
- Question palette updates in real-time
- Timer syncs with server on page load
- Analytics calculated instantly after submission

---

## Support

- Check README.md for detailed documentation
- Review DEPLOYMENT.md for production setup
- Check `/app/api` for API implementation details

---

**Ready to start? Run `pnpm dev` now!**
