# GATEPrep - Quick Reference Card

## 🚀 Get Started in 3 Steps

### Step 1: Install & Run
```bash
cd /vercel/share/v0-project
pnpm install
pnpm dev
```

### Step 2: Seed Database
```bash
# In another terminal
pnpm tsx scripts/seed.ts
```

### Step 3: Access App
- Open http://localhost:3000
- Sign up for a test account
- Explore the dashboard!

---

## 📌 Key Commands

| Command | What it does |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Run production build |
| `pnpm tsx scripts/seed.ts` | Seed database with tests |
| `vercel --prod` | Deploy to Vercel |
| `mongosh "mongodb+srv://..."` | Connect to MongoDB |

---

## 🎯 Main Routes

| Route | Purpose |
|-------|---------|
| `/` | Redirect to dashboard or login |
| `/login` | User login page |
| `/signup` | New user registration |
| `/dashboard` | Performance overview |
| `/tests` | Browse available tests |
| `/exam/[attemptId]` | Take exam |
| `/results` | View all results |
| `/results/[attemptId]` | Detailed result view |
| `/profile` | User profile |

---

## 🔌 API Quick Reference

### Authentication
```bash
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
```

### Tests & Attempts
```bash
GET /api/tests
GET /api/tests/[testId]
POST /api/attempts
PUT /api/attempts/[attemptId]
POST /api/attempts/[attemptId]/submit
```

### Analytics & History
```bash
GET /api/analytics/[attemptId]
GET /api/history
```

---

## 🗄️ Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Student accounts |
| `tests` | GATE test metadata |
| `questions` | Test questions |
| `testAttempts` | Student attempts |
| `analytics` | Performance metrics |

---

## 🔑 Environment Variables

**Required in `.env.local`:**

```env
MONGODB_URI=your-mongodb-url
JWT_SECRET=your-secret-key
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

**For Vercel:**
Add the same variables in Project Settings → Environment Variables

---

## 📊 Feature Checklist

- [x] User Authentication (signup/login)
- [x] Dashboard with stats
- [x] Browse tests
- [x] Full exam interface
  - [x] Timer with countdown
  - [x] Question palette
  - [x] Answer selection
  - [x] Mark for review
  - [x] Auto-save answers
- [x] Results page
  - [x] Score display
  - [x] Section analysis
  - [x] Difficulty breakdown
  - [x] Charts & visualizations
- [x] Performance history
- [x] User profile
- [x] Responsive design

---

## 🧪 Test Account

After running the seed script, test with:

```
Email: test@gateprep.com
Password: TestPassword123
```

Or create your own during signup.

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| "Cannot find module" | `pnpm install` |
| Port 3000 in use | `pnpm dev -- -p 3001` |
| MongoDB connection error | Check MONGODB_URI in .env.local |
| Blank page | Check browser console for errors |
| Tests not loading | Run `pnpm tsx scripts/seed.ts` |

---

## 📚 Documentation Files

| File | Best For |
|------|----------|
| `QUICKSTART.md` | First time setup |
| `SETUP_GUIDE.md` | Detailed setup |
| `COMMANDS.md` | Common commands |
| `README.md` | API reference |
| `DEPLOYMENT.md` | Going to production |
| `PROJECT_OVERVIEW.md` | Understanding the app |

---

## 🚢 Deploy to Vercel

```bash
# 1. Push to GitHub
git add .
git commit -m "Add GATEPrep"
git push

# 2. Go to vercel.com
# 3. Import project from GitHub
# 4. Add environment variables:
#    - MONGODB_URI
#    - JWT_SECRET
# 5. Deploy!
```

---

## 💾 Backup Database

```bash
# Download backup
mongodump --uri="mongodb+srv://..." --out=./backup

# Restore backup
mongorestore ./backup
```

---

## 🎨 Design System

**Colors:**
- Primary: Blue (#4158d0)
- Background: Light gray/white
- Text: Dark gray/black
- Accent: Purple

**Layout:**
- Sidebar navigation
- Top navbar
- Responsive grid
- Mobile-first design

---

## ⚡ Performance Tips

✅ Use Chrome DevTools to debug
✅ Check network tab for API calls
✅ Monitor console for errors
✅ Test on mobile using device emulation
✅ Use Lighthouse audit in DevTools

---

## 🔒 Security Checklist

- [x] Passwords hashed with bcryptjs
- [x] JWT tokens with expiry
- [x] HttpOnly cookies
- [x] Protected routes
- [x] Input validation
- [x] Environment variables secured
- [x] Database user scoping

---

## 📞 Getting Help

1. **Read the docs** → Check documentation files
2. **Check logs** → Look at terminal output
3. **Browser console** → F12 → Console tab
4. **MongoDB Compass** → Inspect database
5. **Vercel dashboard** → Check deployment logs

---

## 🎓 Technology Stack

- Next.js 16
- React 19
- TypeScript
- MongoDB
- Tailwind CSS
- Shadcn/ui
- Recharts
- JWT Auth

---

## ✨ What's Included

✅ Production-ready code
✅ Full authentication system
✅ Complete exam interface
✅ Analytics & results
✅ Responsive design
✅ 10 documentation guides
✅ Database seeding script
✅ Environment configuration
✅ Error handling
✅ Comprehensive comments

---

**Ready to launch? Follow the 3-step guide at the top of this page!**

Questions? Check the documentation files or review the code comments.

Happy coding! 🚀
