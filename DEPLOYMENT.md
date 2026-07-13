# GATEPrep Deployment Guide

Complete guide for deploying GATEPrep to production.

## Pre-Deployment Checklist

- [ ] Generate strong `JWT_SECRET` (use: `openssl rand -base64 32`)
- [ ] Set up MongoDB Atlas cluster or managed MongoDB instance
- [ ] Create production database and collections with proper indexes
- [ ] Test all authentication flows locally
- [ ] Test exam flow end-to-end
- [ ] Verify all API endpoints work correctly
- [ ] Test analytics calculation with sample data
- [ ] Configure environment variables
- [ ] Set up error logging/monitoring
- [ ] Configure CORS if needed

## Local Testing Before Deployment

### 1. Set Up Local MongoDB

```bash
# Using MongoDB locally (macOS with Homebrew)
brew install mongodb-community
brew services start mongodb-community

# Verify MongoDB is running
mongosh

# Or use MongoDB Atlas (cloud)
# Create cluster and get connection string
```

### 2. Configure Environment Variables

```bash
# Copy .env.local template
cp .env.local .env.local.example

# Edit .env.local with your values
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/gateprep
JWT_SECRET=$(openssl rand -base64 32)
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Seed Sample Data

```bash
# Install dependencies if not already done
pnpm install

# Run seed script
pnpm ts-node scripts/seed.ts

# Verify data in MongoDB
mongosh --eval "use gateprep; db.tests.find().pretty()"
```

### 4. Run Dev Server

```bash
pnpm dev
```

### 5. Test Critical Flows

1. **Authentication Flow**
   - Sign up new account
   - Login with credentials
   - Logout
   - Verify JWT tokens in cookies

2. **Exam Flow**
   - Browse available tests
   - Start a test
   - Answer questions
   - Mark for review
   - Submit test

3. **Results Page**
   - View score breakdown
   - Check analytics
   - Review question explanations

4. **Dashboard**
   - View test history
   - Check statistics
   - Verify recent tests display

## MongoDB Atlas Setup

### Step 1: Create Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new project
3. Create a cluster (free tier available)
4. Wait for cluster to be ready (5-10 minutes)

### Step 2: Create Database User

1. Go to "Database Access"
2. Create database user with strong password
3. Note the username and password

### Step 3: Add IP Whitelist

1. Go to "Network Access"
2. Add your local IP: `0.0.0.0/0` (for development only)
3. For production: Add Vercel IP ranges

### Step 4: Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy connection string
4. Replace `<username>`, `<password>`, and `<database>` with your values

### Step 5: Create Collections with Indexes

```javascript
// In MongoDB Compass or mongosh

// Switch to gateprep database
use gateprep;

// Create collections
db.createCollection("users");
db.createCollection("tests");
db.createCollection("questions");
db.createCollection("testAttempts");
db.createCollection("analytics");

// Create indexes for users
db.users.createIndex({ email: 1 }, { unique: true });

// Create indexes for questions
db.questions.createIndex({ testId: 1 });

// Create indexes for testAttempts
db.testAttempts.createIndex({ userId: 1 });
db.testAttempts.createIndex({ testId: 1 });
db.testAttempts.createIndex({ userId: 1, testId: 1 });

// Create indexes for analytics
db.analytics.createIndex({ userId: 1 });
db.analytics.createIndex({ attemptId: 1 });
```

## Vercel Deployment

### Step 1: Push to GitHub

```bash
# Initialize git if not done
git init
git add .
git commit -m "Initial commit: GATEPrep MVP"

# Create repository on GitHub
# Then push
git remote add origin https://github.com/yourusername/gateprep.git
git branch -M main
git push -u origin main
```

### Step 2: Import Project to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Select your GitHub repository
4. Click "Import"

### Step 3: Configure Environment Variables

In Vercel dashboard:
1. Go to project settings → Environment Variables
2. Add production variables:

```
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/gateprep
JWT_SECRET=your-secure-random-string-here
NEXT_PUBLIC_API_URL=https://yourdomain.com
NODE_ENV=production
```

### Step 4: Deploy

1. Click "Deploy" on the Vercel dashboard
2. Wait for deployment to complete
3. Verify deployment by clicking the deployment link

### Step 5: Update MongoDB IP Whitelist

1. Go to MongoDB Atlas
2. Network Access → Add IP Address
3. Add Vercel's IP ranges or `0.0.0.0/0` for simplicity
4. Verify connection works

## Post-Deployment Verification

### 1. Test API Endpoints

```bash
# Test auth signup
curl -X POST https://yourdomain.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","fullName":"Test User"}'

# Test get tests
curl https://yourdomain.com/api/tests

# Check for 401 errors without auth token
```

### 2. Test Full User Flow

1. Visit deployed URL
2. Sign up for new account
3. Login
4. Browse tests
5. Start a test
6. Complete exam flow
7. Verify results page

### 3. Check Logs

In Vercel dashboard:
1. Go to project → Deployments → Latest
2. Click "View Functions" to see server logs
3. Check for errors during user flows

### 4. Monitor Performance

Use Vercel Analytics:
1. Dashboard → Analytics
2. Monitor page load times
3. Check for 500 errors

## Production Security Checklist

- [ ] Change `JWT_SECRET` to production value
- [ ] Enable HTTPS (automatic on Vercel)
- [ ] Set secure cookie flags (already implemented)
- [ ] Use strong MongoDB password
- [ ] Restrict MongoDB IP whitelist to Vercel
- [ ] Enable rate limiting on API routes (recommended for production)
- [ ] Set up error monitoring (Sentry recommended)
- [ ] Configure CORS if frontend is separate domain
- [ ] Enable database backups
- [ ] Set up database access logging
- [ ] Use environment variables for all secrets
- [ ] Disable debug mode in production

## Troubleshooting Deployment

### Issue: Database Connection Failed

```
Error: connect ECONNREFUSED
```

**Solution:**
1. Check `MONGODB_URI` environment variable
2. Verify MongoDB cluster is running
3. Check IP whitelist includes Vercel IPs
4. Test connection string locally first

### Issue: Authentication Not Working

```
Error: Invalid token
```

**Solution:**
1. Verify `JWT_SECRET` is set correctly
2. Check cookies are being set (dev tools)
3. Verify middleware.ts is protecting routes
4. Check token expiration time

### Issue: Slow Page Load

**Solutions:**
1. Enable Vercel Analytics to identify bottleneck
2. Optimize database queries with indexes
3. Consider caching strategies
4. Monitor MongoDB query performance

### Issue: 503 Service Unavailable

**Solutions:**
1. Check Vercel deployment status
2. Check MongoDB connection
3. Review deployment logs for errors
4. Increase MongoDB resource allocation if needed

## Database Backup and Recovery

### MongoDB Atlas Automatic Backups

1. Go to cluster → Backup
2. Enable continuous backups
3. Set retention policy

### Manual Backup

```bash
# Export database
mongodump --uri="mongodb+srv://user:password@cluster.mongodb.net/gateprep" \
  --out=./backup

# Import database
mongorestore --uri="mongodb+srv://user:password@cluster.mongodb.net/gateprep" \
  --dir=./backup
```

## Scaling Considerations

As user base grows:

1. **Database:**
   - Upgrade MongoDB cluster tier
   - Enable sharding if needed
   - Increase replica set nodes

2. **API:**
   - Consider edge caching
   - Implement request rate limiting
   - Add API response caching

3. **Frontend:**
   - Enable image optimization
   - Implement code splitting
   - Use CDN for static assets

4. **Monitoring:**
   - Set up error tracking (Sentry)
   - Configure performance monitoring
   - Set up uptime monitoring

## Support and Maintenance

### Regular Maintenance Tasks

- [ ] Monitor error logs weekly
- [ ] Check database performance
- [ ] Review user feedback
- [ ] Update dependencies monthly
- [ ] Test backup restoration

### Useful Commands

```bash
# Check deployment status
vercel status

# View recent deployments
vercel ls

# Revert to previous deployment
vercel rollback

# Check environment variables
vercel env ls
```

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com)
- [Next.js Deployment Guide](https://nextjs.org/learn/basics/deploying-nextjs-app)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

**Last Updated:** 2024
