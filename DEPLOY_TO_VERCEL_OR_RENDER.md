# Deploy GATEPrep to Vercel or Render

## Option 1: Deploy to Vercel (Recommended for Next.js)

Vercel is the official platform for Next.js and the easiest option.

### Step 1: Push Code to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: GATEPrep MVP"

# Create a new repository on GitHub (https://github.com/new)
# Then push your code:
git remote add origin https://github.com/YOUR_USERNAME/gateprep.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Sign Up" or "Login"
3. Click "New Project"
4. Select "Import Git Repository"
5. Connect your GitHub account
6. Select the `gateprep` repository
7. Click "Import"

### Step 3: Add Environment Variables

In the Vercel dashboard:

1. After importing, you'll see "Environment Variables" section
2. Add these variables:

| Variable | Value | Example |
|----------|-------|---------|
| `MONGODB_URI` | Your MongoDB connection string | `mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep` |
| `JWT_SECRET` | A secure random string | `your-super-secret-jwt-key-min-32-chars` |
| `NEXT_PUBLIC_API_URL` | Your Vercel URL | `https://your-app.vercel.app` |

3. Click "Add Environment Variable" for each one
4. Click "Deploy"

### Step 4: Wait for Deployment

Vercel will automatically:
- Build your Next.js app
- Run tests (if any)
- Deploy to a live URL
- Give you a unique domain

Your app will be live in 2-5 minutes! 🎉

### Access Your App

Once deployed, visit: `https://your-project-name.vercel.app`

**That's it! Vercel deployment is complete.**

---

## Option 2: Deploy to Render

Render is a more general platform supporting any Node.js app.

### Step 1: Push Code to GitHub

Follow the same GitHub steps as above (Option 1, Step 1).

### Step 2: Connect to Render

1. Go to [render.com](https://render.com)
2. Click "Sign Up" or "Login"
3. Click "New +" → "Web Service"
4. Select "Build and deploy from a Git repository"
5. Connect your GitHub account
6. Select the `gateprep` repository
7. Click "Connect"

### Step 3: Configure the Service

Fill in the settings:

| Setting | Value |
|---------|-------|
| **Name** | `gateprep` (or any name you prefer) |
| **Environment** | `Node` |
| **Region** | Choose closest to your location |
| **Branch** | `main` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |

### Step 4: Add Environment Variables

1. Scroll to "Environment Variables" section
2. Click "Add Environment Variable"
3. Add these variables:

```
MONGODB_URI=mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
NEXT_PUBLIC_API_URL=https://your-app.onrender.com
NODE_ENV=production
```

### Step 5: Deploy

1. Click "Create Web Service"
2. Wait for the build to complete (5-10 minutes)
3. Your app will be live at: `https://your-app.onrender.com`

---

## Comparison: Vercel vs Render

| Feature | Vercel | Render |
|---------|--------|--------|
| **Ease of Use** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Next.js Support** | Native (Best) | Good |
| **Free Tier** | Yes (12 serverless functions) | Yes (1 free service) |
| **Cold Start** | Very Fast | Slightly slower |
| **Setup Time** | 2-5 minutes | 5-10 minutes |
| **Recommended** | ✅ YES | ✅ Good alternative |

**Recommendation: Use Vercel** - it's built for Next.js and will give you the best performance.

---

## Verify Deployment Works

After deploying, test these features:

### 1. Sign Up
- Go to `https://your-app.vercel.app/signup`
- Create a test account
- You should receive confirmation

### 2. Login
- Go to `https://your-app.vercel.app/login`
- Login with your test account
- You should see the dashboard

### 3. View Tests (optional)
- Go to `https://your-app.vercel.app/tests`
- No tests yet (we haven't seeded the database)
- This is expected and normal

### 4. Check Database Connection
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- View your cluster
- You should see a new database called `gateprep`
- Collections like `users`, `tests`, etc. should appear as you use the app

---

## Seed Production Database (Optional)

To add test questions to your production MongoDB:

### Option A: Use MongoDB Atlas Web Console

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click your cluster
3. Click "Browse Collections"
4. Manually add tests and questions using the UI

### Option B: Use Local Seeding Script

1. Make sure your `.env.local` has your MongoDB URI
2. Run locally:
   ```bash
   pnpm tsx scripts/seed.ts
   ```
3. This will add sample GATE questions to your MongoDB

### Option C: Create Admin API for Seeding

Build an admin endpoint that seeds data (advanced - not included in MVP).

---

## Post-Deployment Checklist

- [ ] App loads without errors
- [ ] Signup works
- [ ] Login works
- [ ] Dashboard displays
- [ ] Tests page loads (even if no tests yet)
- [ ] Database shows new collections in MongoDB Atlas
- [ ] Environment variables are set in Vercel/Render
- [ ] Custom domain configured (optional)

---

## Troubleshooting

### "Cannot find module" errors
**Solution:** Make sure all dependencies are installed:
```bash
pnpm install
```

### "MongoDB connection failed"
**Solution:** Check your `MONGODB_URI` environment variable:
- Correct connection string?
- Username and password correct?
- Database name included?
- IP address whitelisted in MongoDB Atlas?

### "JWT_SECRET is missing"
**Solution:** Add environment variable in Vercel/Render dashboard

### "Page shows blank"
**Solution:** 
1. Check browser console for errors (F12)
2. Check Vercel/Render deployment logs
3. Verify environment variables are set

---

## Next Steps

After deployment:

1. **Add Test Questions** - Use the seeding script or add manually
2. **Customize Branding** - Update logo, colors, title
3. **Invite Users** - Share your deployed URL
4. **Monitor Performance** - Check Vercel/Render analytics
5. **Scale Features** - Add more exam subjects, AI recommendations, etc.

---

## Support & Docs

- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **Next.js Docs:** https://nextjs.org/docs
- **MongoDB Docs:** https://docs.mongodb.com

Good luck! Your GATEPrep platform is ready for the world! 🚀
