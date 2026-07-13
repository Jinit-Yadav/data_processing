# GATEPrep Deployment Checklist

## Pre-Deployment

- [ ] All tests passing locally
- [ ] No console errors in development
- [ ] Environment variables created in Vercel settings
- [ ] MongoDB Atlas cluster configured
- [ ] Test account created and working
- [ ] Database seeded with test questions
- [ ] All routes tested locally

## Environment Variables to Add in Vercel

Go to **Project Settings → Environment Variables** and add:

1. **MONGODB_URI**
   - Value: `mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep`
   - Environments: Production, Preview, Development

2. **JWT_SECRET**
   - Value: Your secure random secret (copy from .env.local)
   - Environments: Production, Preview, Development

3. **NEXT_PUBLIC_API_URL** (Optional)
   - Value: Your Vercel deployment URL (e.g., `https://gateprep.vercel.app`)
   - Environments: Production only

## Deployment Steps

### Option 1: Deploy from GitHub (Recommended)

1. **Connect GitHub Repository**
   - Go to Vercel dashboard
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

2. **Configure Project**
   - Framework: Next.js
   - Root Directory: ./ (default)
   - Build Command: `pnpm build`
   - Start Command: `pnpm start`
   - Installation Command: `pnpm install`

3. **Add Environment Variables**
   - Add MONGODB_URI
   - Add JWT_SECRET
   - Add NEXT_PUBLIC_API_URL (with your Vercel domain)

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete (5-10 minutes)

### Option 2: Deploy Using Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy from project directory
vercel --prod

# Add environment variables when prompted
# MONGODB_URI: mongodb+srv://...
# JWT_SECRET: your-secret-key
```

## Post-Deployment

- [ ] Test login/signup on production URL
- [ ] Verify database connection
- [ ] Check that tests are loading
- [ ] Test exam flow end-to-end
- [ ] Verify results page displays correctly
- [ ] Check responsive design on mobile
- [ ] Monitor logs in Vercel dashboard
- [ ] Set up error tracking (optional)

## Seed Production Database

Once deployed, seed the production database:

```bash
# Set environment to production
export NODE_ENV=production

# Run seed script against production MongoDB
pnpm tsx scripts/seed.ts
```

Or use MongoDB Compass to manually insert test data.

## Common Issues & Solutions

### Build Fails with "Cannot find module"

**Solution:**
```bash
# Clear cache and rebuild
vercel --prod --no-cache
```

### Deployment succeeds but app shows blank page

**Troubleshooting:**
1. Check Vercel logs: `vercel logs <url>`
2. Verify environment variables are set
3. Check MongoDB connection in logs
4. Ensure MONGODB_URI is correct with production DB

### "MongoServerError: connect ECONNREFUSED"

**Solution:**
- Verify MongoDB Atlas IP whitelist includes Vercel IPs
- Go to MongoDB Atlas → Network Access
- Add "Allow access from anywhere" (0.0.0.0/0) or specific Vercel IPs

### Authentication not working

**Solution:**
- Verify JWT_SECRET is set in Vercel
- Check that cookies are being sent (browser DevTools → Application → Cookies)
- Verify middleware is running (check Vercel logs)

### Tests not appearing

**Solution:**
- Run seed script in production: `pnpm tsx scripts/seed.ts`
- Verify MongoDB connection with seed script
- Check that tests collection has documents

## Monitoring & Maintenance

### Set Up Logs

```bash
# View real-time logs
vercel logs <deployment-url> --follow

# View specific function logs
vercel logs <deployment-url> --function /api/auth/login
```

### Monitor Performance

- Check Vercel Analytics dashboard
- Monitor Core Web Vitals
- Track error rates in Vercel logs

### Backup Database

Regularly backup your MongoDB data:
```bash
# Using mongodump
mongodump --uri="mongodb+srv://..." --out=./backup
```

## Scaling Considerations

As your platform grows:

1. **Add Caching Layer**: Implement Redis via Upstash for frequent queries
2. **Optimize Database**: Add indexes to frequently queried fields
3. **API Rate Limiting**: Add rate limiting to prevent abuse
4. **CDN**: Enable Vercel Edge Caching for static assets
5. **Database Sharding**: Consider sharding if database grows very large

## Rollback Plan

If deployment causes issues:

```bash
# Rollback to previous deployment
vercel --prod rollback

# Or redeploy previous version from GitHub
# Go to Vercel dashboard → Deployments → Select previous → Promote to Production
```

## Success Criteria

✅ Platform is live at your Vercel URL
✅ Users can sign up and log in
✅ Tests are loading from database
✅ Students can take exams
✅ Results and analytics are calculating correctly
✅ Mobile experience is responsive
✅ All environment variables working
✅ MongoDB connection stable

## Next Steps

1. Monitor production for 24 hours
2. Gather user feedback
3. Add admin features for test management
4. Implement email notifications
5. Add performance optimizations based on analytics
