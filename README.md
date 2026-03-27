# 🚀 XCHANGO - Community Skill Exchange Platform

A full-stack web application built with Next.js 14 that enables college students to exchange skills, earn XPoints, and collaborate across colleges.

## ✨ Features

### 🔐 Authentication
- JWT-based authentication with HTTP-only cookies
- Secure password hashing with bcrypt
- Protected dashboard routes with middleware

### 📚 Skill Exchange
- Post skills you can teach
- Browse and filter available skills
- Request skills and spend XPoints
- Automatic XPoint transactions between users

### 🚨 Emergency Help
- Create urgent help requests
- Three urgency levels (Low, Medium, High)
- Bonus XPoints for helpers (20-50 XP)
- Real-time status tracking

### 💰 XPoints Wallet
- Track all transactions
- View earn/spend history
- Real-time balance updates
- Transaction categorization

### 👤 User Profiles
- Personalized user profiles
- Skills offered and wanted
- Rating system
- Achievement tracking

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT, bcryptjs
- **Styling:** Tailwind CSS with custom animations

## 📁 Project Structure

```
xchango/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.js
│   │   │   ├── login/route.js
│   │   │   ├── logout/route.js
│   │   │   └── me/route.js
│   │   ├── skills/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   ├── emergency/
│   │   │   ├── route.js
│   │   │   └── [id]/route.js
│   │   └── wallet/route.js
│   ├── dashboard/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── post-skill/page.js
│   │   ├── browse/page.js
│   │   ├── emergency/page.js
│   │   ├── wallet/page.js
│   │   └── profile/page.js
│   ├── login/page.js
│   ├── signup/page.js
│   ├── layout.js
│   ├── page.js
│   └── globals.css
├── lib/
│   ├── db.js
│   └── auth.js
├── models/
│   ├── User.js
│   ├── Skill.js
│   ├── Emergency.js
│   └── Transaction.js
├── middleware.js
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── next.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB installed and running
- npm or yarn package manager

### Installation

1. **Clone or download the project:**
   ```bash
   cd xchango
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Edit `.env.local`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/xchango
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   ```bash
   # Make sure MongoDB is running on port 27017
   mongod
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Database Models

### User
- name, email, password (hashed)
- college, skillsOffered, skillsWanted
- xpoints (default: 100), rating
- bio, createdAt

### Skill
- title, category, description
- level, mode, availability
- xpointsRequired, postedBy
- status, createdAt

### Emergency
- title, description, urgency
- deadline, category, postedBy
- helpedBy, status, createdAt

### Transaction
- userId, type (Earn/Spend)
- amount, reason, relatedTo
- relatedId, createdAt

## 🎯 Key Features Explained

### XPoints System
- New users start with 100 XPoints
- Earn XPoints by teaching skills
- Spend XPoints to learn skills
- Bonus XPoints for emergency help (20-50 XP based on urgency)

### Skill Request Flow
1. User browses available skills
2. User requests a skill (XPoints deducted)
3. XPoints transferred to teacher
4. Contact details shared
5. Transaction recorded for both users

### Emergency Help Flow
1. User posts emergency request with urgency level
2. Helper volunteers
3. Status changes to "In Progress"
4. Original poster marks as resolved
5. Helper receives bonus XPoints

## 🎨 Design Features

- Modern gradient-based design
- Glass morphism effects
- Smooth animations and transitions
- Fully responsive layout
- Custom color scheme (Purple/Indigo/Green/Red)
- Space Mono + Inter font combination

## 🔒 Security Features

- HTTP-only cookies for JWT storage
- Password hashing with bcrypt
- Protected API routes
- Middleware-based route protection
- Input validation
- MongoDB injection prevention

## 📱 Pages Overview

### Public Pages
- **Home:** Landing page with features and call-to-action
- **Login:** User authentication
- **Signup:** New user registration with skill selection

### Dashboard Pages
- **Dashboard:** Overview with stats and quick actions
- **Browse Skills:** Search and filter available skills
- **Post Skill:** Create new skill offerings
- **Emergency:** Create and view emergency requests
- **Wallet:** Transaction history and balance
- **Profile:** User profile and achievements

## 🛣️ API Routes

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Skills
- `GET /api/skills` - Get all skills (with filters)
- `POST /api/skills` - Create new skill
- `GET /api/skills/[id]` - Get single skill
- `POST /api/skills/[id]` - Request skill (transaction)
- `DELETE /api/skills/[id]` - Delete skill

### Emergency
- `GET /api/emergency` - Get emergency requests
- `POST /api/emergency` - Create emergency request
- `PATCH /api/emergency/[id]` - Help or resolve emergency

### Wallet
- `GET /api/wallet` - Get transaction history

## 🎓 Usage Example

1. **Sign up** with your college email
2. **Select skills** you offer and want to learn
3. **Post skills** you can teach (set XPoints)
4. **Browse skills** and request to learn
5. **Help with emergencies** for bonus XPoints
6. **Track transactions** in your wallet

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production
```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_random_jwt_secret
NODE_ENV=production
```

## 🤝 Contributing

This is a learning project. Feel free to fork and customize!

## 📄 License

MIT License - Feel free to use this project for learning and development.

## 🎉 Credits

Built with ❤️ for student communities using:
- Next.js 14
- MongoDB
- Tailwind CSS
- React

---

**XCHANGO** - Where Skills Meet Community 🚀
