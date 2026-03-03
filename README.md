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


## Deploy on Netlify
This project **is a website** (Next.js). Netlify can host it using the official Next.js plugin.

1) Push this folder to GitHub (recommended) or drag-and-drop to Netlify.
2) Netlify will read `netlify.toml`. If it asks:
   - Build command: `npm run build`
   - Publish directory: `.next`
3) In Netlify → Site configuration → Environment variables, add:
   - NEXT_PUBLIC_FIREBASE_API_KEY
   - NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
   - NEXT_PUBLIC_FIREBASE_PROJECT_ID
   - NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
   - NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
   - NEXT_PUBLIC_FIREBASE_APP_ID
4) Deploy.

Firebase Auth + Firestore run in the browser, so it works fine on Netlify.


## New in this build
- Responsive mobile layout
- Folders / categories
- Tags
- Inbox filters by folder and tag
- Organize page for managing folders and tags
