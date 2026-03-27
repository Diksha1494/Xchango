# 🚀 XCHANGO - Quick Setup Guide

## Prerequisites Checklist
- ✅ Node.js 18+ installed
- ✅ MongoDB installed and running
- ✅ Terminal/Command prompt ready

## Step-by-Step Setup

### 1. Install Dependencies
```bash
cd xchango
npm install
```

### 2. Configure Environment
The `.env.local` file is already created with default values.

For production, update these values:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - A secure random string (generate one!)
- `NODE_ENV` - Set to 'production' for production

### 3. Start MongoDB
Make sure MongoDB is running on your machine:

**Windows:**
```bash
# MongoDB should start automatically as a service
# Or run: mongod
```

**Mac/Linux:**
```bash
mongod
# Or if installed via Homebrew:
brew services start mongodb-community
```

**Using MongoDB Atlas (Cloud):**
1. Create free account at mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update MONGODB_URI in .env.local

### 4. Run Development Server
```bash
npm run dev
```

### 5. Open Application
Open your browser and go to:
```
http://localhost:3000
```

## First Time Use

### Test User Flow
1. Go to `/signup`
2. Create an account:
   - Name: Test User
   - Email: test@college.edu
   - Password: password123
   - College: MIT
   - Select some skills

3. You'll automatically login and receive 100 XPoints!

### Create Sample Data
1. **Post a Skill:**
   - Go to Dashboard → Post Skill
   - Fill in details (e.g., "React Development")
   - Set XPoints (e.g., 20)

2. **Create Another User:**
   - Logout
   - Signup with different email
   - Browse skills and request the skill you posted

3. **Test Emergency:**
   - Go to Emergency tab
   - Create an urgent request
   - Switch users to help with it

## Troubleshooting

### MongoDB Connection Error
**Problem:** Can't connect to MongoDB
**Solution:** 
- Make sure MongoDB is running: `mongod`
- Check if port 27017 is available
- Verify MONGODB_URI in .env.local

### Port 3000 Already in Use
**Problem:** Port 3000 is busy
**Solution:**
- Change port: `npm run dev -- -p 3001`
- Or kill process using port 3000

### Module Not Found
**Problem:** Missing dependencies
**Solution:**
- Delete node_modules: `rm -rf node_modules`
- Delete package-lock.json: `rm package-lock.json`
- Reinstall: `npm install`

## Project Structure Quick Reference

```
xchango/
├── app/                    # Next.js App Router
│   ├── api/               # Backend API routes
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Login page
│   ├── signup/           # Signup page
│   └── page.js           # Homepage
├── lib/                   # Utility functions
│   ├── db.js             # MongoDB connection
│   └── auth.js           # JWT helpers
├── models/               # Mongoose models
│   ├── User.js
│   ├── Skill.js
│   ├── Emergency.js
│   └── Transaction.js
├── middleware.js         # Route protection
└── .env.local           # Environment variables
```

## Key Features to Test

1. **Authentication:**
   - Signup → Login → Dashboard
   - Logout → Login again

2. **Skills:**
   - Post skill → Browse → Request skill
   - Check XPoints deduction/addition

3. **Emergency:**
   - Create request → Help → Mark resolved
   - Check bonus XPoints

4. **Wallet:**
   - View transaction history
   - Check earn/spend totals

## Development Tips

### Hot Reload
- Changes to files automatically reload
- API routes may need manual refresh

### Database Inspection
```bash
# Connect to MongoDB shell
mongosh

# Use the database
use xchango

# View collections
show collections

# View users
db.users.find()

# View skills
db.skills.find()
```

### Clear Database (Reset)
```bash
mongosh
use xchango
db.dropDatabase()
```

## Next Steps

1. **Customize Design:**
   - Edit `app/globals.css` for colors
   - Modify `tailwind.config.js` for theme

2. **Add Features:**
   - Messaging between users
   - Skill reviews/ratings
   - Advanced search filters
   - User achievements

3. **Deploy:**
   - Push to GitHub
   - Deploy to Vercel
   - Set up MongoDB Atlas for production

## Need Help?

Check the full README.md for:
- Detailed API documentation
- Database schema details
- Deployment instructions
- Architecture overview

---

**Happy Coding! 🚀**
