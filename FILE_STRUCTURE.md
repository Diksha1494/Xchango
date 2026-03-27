# 📁 XCHANGO - Complete File Structure

## Root Directory
```
xchango/
├── 📄 .env.local                  # Environment variables
├── 📄 .gitignore                  # Git ignore rules
├── 📄 README.md                   # Full documentation
├── 📄 SETUP.md                    # Quick setup guide
├── 📄 package.json                # Dependencies & scripts
├── 📄 next.config.js              # Next.js configuration
├── 📄 tailwind.config.js          # Tailwind CSS config
├── 📄 postcss.config.js           # PostCSS config
├── 📄 middleware.js               # Route protection
├── 📁 app/                        # Next.js App Router
├── 📁 lib/                        # Utility functions
├── 📁 models/                     # Database models
└── 📁 components/                 # Reusable components (empty, ready for future use)
```

## App Directory (Frontend + API)
```
app/
├── 📄 layout.js                   # Root layout
├── 📄 page.js                     # Homepage (landing page)
├── 📄 globals.css                 # Global styles + Tailwind
│
├── 📁 login/
│   └── 📄 page.js                 # Login page
│
├── 📁 signup/
│   └── 📄 page.js                 # Signup page with skill selection
│
├── 📁 dashboard/                  # Protected dashboard area
│   ├── 📄 layout.js               # Dashboard layout with sidebar
│   ├── 📄 page.js                 # Dashboard overview
│   │
│   ├── 📁 post-skill/
│   │   └── 📄 page.js             # Post new skill form
│   │
│   ├── 📁 browse/
│   │   └── 📄 page.js             # Browse & filter skills
│   │
│   ├── 📁 emergency/
│   │   └── 📄 page.js             # Emergency requests
│   │
│   ├── 📁 wallet/
│   │   └── 📄 page.js             # Transaction history
│   │
│   └── 📁 profile/
│       └── 📄 page.js             # User profile
│
└── 📁 api/                        # Backend API Routes
    ├── 📁 auth/
    │   ├── 📁 signup/
    │   │   └── 📄 route.js        # POST - Create account
    │   ├── 📁 login/
    │   │   └── 📄 route.js        # POST - Login user
    │   ├── 📁 logout/
    │   │   └── 📄 route.js        # POST - Logout user
    │   └── 📁 me/
    │       └── 📄 route.js        # GET - Current user info
    │
    ├── 📁 skills/
    │   ├── 📄 route.js            # GET - List skills, POST - Create skill
    │   └── 📁 [id]/
    │       └── 📄 route.js        # GET - Single skill, POST - Request skill, DELETE - Delete skill
    │
    ├── 📁 emergency/
    │   ├── 📄 route.js            # GET - List emergencies, POST - Create emergency
    │   └── 📁 [id]/
    │       └── 📄 route.js        # PATCH - Help/Resolve emergency
    │
    └── 📁 wallet/
        └── 📄 route.js            # GET - Transaction history
```

## Library Directory (Utilities)
```
lib/
├── 📄 db.js                       # MongoDB connection handler
└── 📄 auth.js                     # JWT & password utilities
```

## Models Directory (Database Schemas)
```
models/
├── 📄 User.js                     # User model (auth, profile, XPoints)
├── 📄 Skill.js                    # Skill model (offerings)
├── 📄 Emergency.js                # Emergency request model
└── 📄 Transaction.js              # XPoints transaction model
```

## 📊 File Count Summary

**Total Files:** 33 files

### By Category:
- **Frontend Pages:** 10 files
  - Homepage, Login, Signup
  - Dashboard (7 pages)

- **API Routes:** 11 files
  - Auth (4 routes)
  - Skills (2 routes)
  - Emergency (2 routes)  
  - Wallet (1 route)

- **Database Models:** 4 files
  - User, Skill, Emergency, Transaction

- **Configuration:** 6 files
  - package.json, next.config, tailwind.config, etc.

- **Documentation:** 2 files
  - README.md, SETUP.md

## 🎯 Key Files Explained

### Configuration Files
| File | Purpose |
|------|---------|
| `package.json` | Dependencies (Next.js, React, MongoDB, JWT, bcrypt, etc.) |
| `next.config.js` | Next.js settings (server actions config) |
| `tailwind.config.js` | Custom colors, animations, fonts |
| `.env.local` | MongoDB URI, JWT secret |
| `middleware.js` | Protects dashboard routes, redirects logic |

### Core Backend Files
| File | Purpose |
|------|---------|
| `lib/db.js` | MongoDB connection with caching |
| `lib/auth.js` | JWT generation/verification, password hashing |
| `models/User.js` | User schema (email, password, XPoints, skills) |
| `models/Skill.js` | Skill offerings schema |
| `models/Emergency.js` | Urgent help requests |
| `models/Transaction.js` | XPoints transaction log |

### Core Frontend Files
| File | Purpose |
|------|---------|
| `app/page.js` | Landing page with hero, features, CTA |
| `app/login/page.js` | Login form with validation |
| `app/signup/page.js` | Signup with skill selection |
| `app/dashboard/page.js` | Dashboard overview with stats |
| `app/dashboard/browse/page.js` | Skills browser with filters |
| `app/dashboard/post-skill/page.js` | Create skill form |
| `app/dashboard/emergency/page.js` | Emergency system |
| `app/dashboard/wallet/page.js` | Transaction history |
| `app/dashboard/profile/page.js` | User profile display |
| `app/globals.css` | Global styles, animations, Tailwind |

## 🚀 API Endpoints Summary

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Skills
- `GET /api/skills?category=X&level=Y` - Browse skills (with filters)
- `POST /api/skills` - Create new skill
- `GET /api/skills/[id]` - Get single skill details
- `POST /api/skills/[id]` - Request skill (XPoints transaction)
- `DELETE /api/skills/[id]` - Delete own skill

### Emergency
- `GET /api/emergency?status=Open` - List emergencies
- `POST /api/emergency` - Create emergency request
- `PATCH /api/emergency/[id]` - Help or resolve emergency

### Wallet
- `GET /api/wallet` - Get transaction history

## 📦 Dependencies

### Production Dependencies
```json
{
  "next": "14.2.3",
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "mongoose": "^8.3.2",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "cookie": "^0.6.0"
}
```

### Dev Dependencies
```json
{
  "tailwindcss": "^3.4.3",
  "autoprefixer": "^10.4.19",
  "postcss": "^8.4.38",
  "eslint": "^8.57.0",
  "eslint-config-next": "14.2.3"
}
```

## 🎨 Design System

### Colors (in tailwind.config.js)
- **Primary:** Purple (50-900 shades)
- **Accent:** Green/Emerald (50-900 shades)
- **Emergency:** Red gradients
- **Neutral:** Gray shades

### Typography
- **Display Font:** Space Mono (monospace)
- **Body Font:** Inter (sans-serif)

### Custom Classes (in globals.css)
- `gradient-text` - Purple gradient text
- `glass-effect` - Glassmorphism background
- `card-hover` - Hover lift effect
- `btn-primary` - Primary gradient button
- `btn-secondary` - Secondary outline button
- `input-field` - Styled form inputs

---

**Total Project Size:** ~33 files, ready for production! 🚀
