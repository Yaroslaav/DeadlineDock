# DeadlineDock

A TickTick-inspired (but original) task & deadline tracker built with **Next.js (App Router)** + **Firebase (Auth + Firestore)**.

Features in this MVP:
- Inbox tasks (CRUD) synced per-user (Firestore)
- Calendar month view (tasks by due date)
- Eisenhower Matrix view (urgent/important quadrants)
- Habit tracker (daily completions + streak)
- Countdowns (live ticking)

## 1) Prereqs
- Node.js 18+ (or 20+ recommended)
- A Firebase project (you'll add your config later)

## 2) Setup
```bash
npm install
cp .env.example .env.local
# fill Firebase env values in .env.local
npm run dev
```

Open http://localhost:3000

## 3) Firebase setup checklist
### Auth
- Firebase Console → Authentication → Sign-in method → enable **Google**

### Firestore
- Firebase Console → Firestore Database → Create database (production or test)
- Create it in your preferred region

### Add a Web App
- Project settings → Your apps → Web app → copy the config values into `.env.local`

## 4) Firestore Security Rules (recommended)
Replace your rules with `firebase/firestore.rules` and deploy.

## 5) Hosting
- `npm run build`
- `firebase init hosting` (choose this project, set `out`? — for Next.js we deploy via Firebase Hosting + framework-aware build)
Recommended: use Firebase Hosting with **frameworks** support:
```bash
firebase init hosting
# choose: "Use a web framework" -> Next.js
firebase deploy
```

> If you prefer the classic flow, you can deploy on Vercel instead.

## Notes
This project deliberately does NOT copy TickTick UI/assets. It’s an original implementation with similar functionality.
