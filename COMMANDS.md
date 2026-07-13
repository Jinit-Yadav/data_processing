# Quick Commands Reference

## Get Started in 3 Minutes

```bash
# 1. Install dependencies
pnpm install

# 2. Seed database with test questions
pnpm tsx scripts/seed.ts

# 3. Start development server
pnpm dev
```

Open http://localhost:3000 and sign up!

---

## Common Commands

### Development

```bash
# Start dev server (auto-reloads on changes)
pnpm dev

# Start on different port
pnpm dev -- -p 3001

# Type checking
pnpm typecheck

# Check for lint errors
pnpm lint

# Format code
pnpm format
```

### Database

```bash
# Seed database with sample tests (run once)
pnpm tsx scripts/seed.ts

# Connect to MongoDB Atlas with CLI
mongosh "mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/"

# View all tests
db.tests.find()

# View all users
db.users.find()

# Clear all data (careful!)
db.tests.deleteMany({})
db.questions.deleteMany({})
db.testAttempts.deleteMany({})
db.analytics.deleteMany({})
db.users.deleteMany({})
```

### Production

```bash
# Build for production
pnpm build

# Start production server (requires build first)
pnpm start

# Build and start
pnpm build && pnpm start
```

### Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod

# View deployment logs
vercel logs <url>

# List all deployments
vercel list

# Rollback to previous deployment
vercel --prod rollback
```

---

## Environment Setup

### Generate JWT Secret

```bash
# Generate a secure random JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Create .env.local

```bash
cat > .env.local << 'EOF'
MONGODB_URI=mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep
JWT_SECRET=<paste-your-generated-secret>
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
EOF
```

---

## Testing

### Test Authentication Flow

```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@gateprep.com",
    "password": "TestPassword123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@gateprep.com",
    "password": "TestPassword123"
  }'

# Get Tests (requires JWT token from login)
curl -X GET http://localhost:3000/api/tests \
  -H "Cookie: token=<your-jwt-token>"
```

### Test API Endpoints

```bash
# Get all tests
curl http://localhost:3000/api/tests

# Get specific test
curl http://localhost:3000/api/tests/<test-id>

# Get user history
curl http://localhost:3000/api/history \
  -H "Cookie: token=<jwt-token>"

# Get analytics for attempt
curl http://localhost:3000/api/analytics/<attempt-id> \
  -H "Cookie: token=<jwt-token>"
```

---

## Troubleshooting

### Clear All and Start Fresh

```bash
# Stop dev server (Ctrl+C)

# Remove dependencies
rm -rf node_modules pnpm-lock.yaml

# Reinstall
pnpm install

# Clear database
mongosh "mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/"
# Then: db.users.deleteMany({}); db.tests.deleteMany({}); etc.

# Restart
pnpm dev
```

### Debug Mode

```bash
# Run with debug logs
DEBUG=* pnpm dev

# Run Node with inspect flag
node --inspect-brk node_modules/.bin/pnpm tsx scripts/seed.ts
```

### View Logs

```bash
# Dev server logs (automatically shown in terminal)

# Production logs (Vercel)
vercel logs <deployment-url> --follow

# MongoDB operations
mongosh "mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/"
# Then: db.setLogLevel("debug")
```

---

## Database Migrations

### Add New Test

```bash
mongosh "mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/"

db.tests.insertOne({
  title: "GATE 2024 - Computer Science",
  subject: "CSE",
  totalQuestions: 65,
  duration: 180,
  totalMarks: 100,
  negativeMarking: 0.33,
  sections: [
    { name: "General Aptitude", duration: 30, marks: 15 },
    { name: "Core", duration: 150, marks: 85 }
  ],
  createdAt: new Date()
})
```

### Reset User Password

```bash
# Generate hash for new password
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('newpassword123', 10))"

# Update user (in mongosh)
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { password: "hash-from-above" } }
)
```

---

## Useful Resources

- [Next.js Docs](https://nextjs.org/docs)
- [MongoDB Docs](https://docs.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Shadcn/ui Components](https://ui.shadcn.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

## Performance Tips

```bash
# Analyze bundle size
pnpm build && npx next-bundle-analyzer

# Profile performance
pnpm dev -- --turbopack

# Build stats
pnpm build --analyze
```

---

## Version Info

To check installed versions:

```bash
pnpm list next react mongodb
node --version
pnpm --version
```

Current requirements:
- Node: 18+
- pnpm: 8+
- MongoDB: Any recent version (using Atlas)
