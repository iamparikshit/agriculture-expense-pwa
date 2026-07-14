# Agriculture Expense Tracker — Setup & Deployment Guide

A simple guide to set up the database and host this app on Vercel. No technical background needed — just follow each step in order.

---

## What This App Does

This is an agriculture expense tracker styled like an Android app. It helps you track income and expenses across 5 categories:

1. **Renukapur Farm**
2. **Shabaspur Farm**
3. **Dhanaj Farm**
4. **Sitafal Farm**
5. **Cow Expense**

Each farm category has 12 sub-categories (like Nangare/Vakharne, Biyane, harvesting, Income, etc.). The Cow Expense category has 9 sub-categories (like dhep, hirwa chara, Doctor + medicine, income, etc.).

When you pick a sub-category called "Income" or "income", the app automatically treats that entry as profit instead of an expense.

The home screen shows a **yearly** summary (profit, total income, total expenses). The calendar shows a **monthly** view with daily transaction dots.

### Authentication

The app requires **sign-up / sign-in** using email and password. Only signed-in users can add, view, and delete expenses. Each user's transactions are private — no one else can see or modify them. Without signing in, the app shows a login screen and nothing else.

---

## Part 1: Set Up the Database (Supabase)

The app uses **Supabase** (a free online database) to store all transactions. You need to create one table in it.

### Step 1: Log in to Supabase

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in (or create a free account)
3. You should already have a project created. Click on it.

### Step 2: Find Your Project URL and API Key

1. In your Supabase project, click the **gear icon** (Settings) on the left sidebar
2. Click **API**
3. You will see two important values:
   - **Project URL** — looks like `https://yourproject.supabase.co`
   - **anon public key** — a very long string starting with `eyJ...`

Keep this page open. You will need these two values later.

### Step 3: Create the Database Table

1. In Supabase, click **SQL Editor** on the left sidebar
2. Click **New query**
3. Copy and paste the entire SQL below into the editor:

```sql
CREATE TABLE IF NOT EXISTS agri_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_category text NOT NULL,
  sub_category text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  is_income boolean NOT NULL DEFAULT false,
  description text,
  date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agri_expenses_date ON agri_expenses(date);
CREATE INDEX IF NOT EXISTS idx_agri_expenses_parent ON agri_expenses(parent_category);
CREATE INDEX IF NOT EXISTS idx_agri_expenses_year ON agri_expenses(EXTRACT(YEAR FROM date));
CREATE INDEX IF NOT EXISTS idx_agri_expenses_user_id ON agri_expenses(user_id);

ALTER TABLE agri_expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_agri_expenses" ON agri_expenses;
CREATE POLICY "select_own_agri_expenses" ON agri_expenses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_agri_expenses" ON agri_expenses;
CREATE POLICY "insert_own_agri_expenses" ON agri_expenses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_agri_expenses" ON agri_expenses;
CREATE POLICY "update_own_agri_expenses" ON agri_expenses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_agri_expenses" ON agri_expenses;
CREATE POLICY "delete_own_agri_expenses" ON agri_expenses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
```

4. Click the **Run** button (green play icon)
5. You should see a "Success" message. Your table is now created.

### What This Table Stores

| Column | What it holds | Example |
|---|---|---|
| id | Auto-generated unique ID | (automatic) |
| user_id | The signed-in user who owns this transaction | (automatic) |
| parent_category | Which farm or cow expense | "Renukapur Farm" |
| sub_category | The sub-category picked | "Biyane" |
| amount | The money amount | 500 |
| is_income | Whether it's income (true) or expense (false) | true |
| description | Optional note | "Sold harvest" |
| date | The transaction date | 2025-07-14 |
| created_at | Auto timestamp | (automatic) |

---

## Part 2: Connect the App to the Database

The app needs to know your Supabase URL and API key to talk to the database.

### Step 4: Update the .env File

In your project folder, there is a file called `.env`. It contains two lines:

```
VITE_SUPABASE_URL=https://yourproject.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace the values with the ones from Step 2:
- `VITE_SUPABASE_URL` = your Project URL
- `VITE_SUPABASE_ANON_KEY` = your anon public key

Save the file.

> **Important:** Never share this file or these keys publicly. The `.gitignore` file already excludes `.env` from git.

---

## Part 3: Host on Vercel

Vercel is a free hosting platform. It will put your app online so anyone can use it on their phone browser.

### Step 5: Push Your Code to GitHub

1. Go to [https://github.com](https://github.com) and sign in
2. Click **New repository**
3. Give it a name (like `agri-expense-tracker`)
4. Set it to **Private** (recommended)
5. Click **Create repository**
6. Follow the instructions GitHub shows you to push your code. From your project folder, run:

```bash
git init
git add .
git commit -m "Agriculture expense tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/agri-expense-tracker.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 6: Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign in (use your GitHub account)
2. Click **Add New** → **Project**
3. You should see your GitHub repository listed. Click **Import** next to it
4. Vercel will auto-detect this is a Vite project. You do not need to change any build settings.
5. Before clicking Deploy, you need to add your environment variables:
   - Click **Environment Variables** to expand that section
   - Add a variable with Key = `VITE_SUPABASE_URL` and Value = your Supabase Project URL
   - Add another variable with Key = `VITE_SUPABASE_ANON_KEY` and Value = your Supabase anon key
6. Click **Deploy**
7. Wait 1-2 minutes. Vercel will build and deploy your app.
8. When done, you will see a URL like `https://agri-expense-tracker.vercel.app`. This is your live app.

### Step 7: Test It

1. Open the Vercel URL on your phone browser
2. Try adding a transaction — pick a category, sub-category, enter an amount, and save
3. Check the home dashboard to see your yearly summary update
4. Open the calendar tab to see the monthly view

---

## Part 4: Installing as an App on Your Phone (PWA)

Since this is a PWA (Progressive Web App), you can install it on your phone so it feels like a real app.

### On Android:
1. Open the Vercel URL in **Chrome**
2. Tap the **three dots** menu (top right)
3. Tap **Add to Home screen**
4. Give it a name and tap **Add**
5. It will now appear in your app drawer and home screen like a native app

### On iPhone:
1. Open the Vercel URL in **Safari**
2. Tap the **Share** button (square with up arrow)
3. Tap **Add to Home Screen**
4. Tap **Add**

---

## Project File Structure

Here is what each file does, in case you want to make changes later:

```
project/
├── .env                         # Your Supabase URL and API key (secret)
├── index.html                   # The HTML shell (page title, meta tags)
├── package.json                 # List of dependencies and scripts
├── vite.config.ts               # Vite build configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js            # PostCSS configuration
├── tsconfig.json                # TypeScript configuration
├── src/
│   ├── main.tsx                 # App entry point (renders the app)
│   ├── App.tsx                   # Main app: auth gate, bottom nav, FAB, screen routing
│   ├── index.css                 # Global styles, Android theme, animations
│   ├── hooks/
│   │   ├── useExpenses.ts        # Fetches all transactions from Supabase (per user)
│   │   └── useAuth.ts            # Tracks sign-in session state
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client connection + data types
│   │   ├── categories.ts         # All 5 categories and their sub-categories
│   │   └── format.ts             # Currency and date formatting helpers
│   └── screens/
│       ├── AuthScreen.tsx        # Sign-in / sign-up screen (email + password)
│       ├── HomeDashboard.tsx     # Home screen: yearly profit, category cards, bar chart
│       ├── AddExpenseScreen.tsx  # Add transaction form with dynamic sub-categories
│       ├── CalendarScreen.tsx    # Full-screen calendar (opened from dashboard)
│       ├── CategoryDetailScreen.tsx # Per-category breakdown with delete option
│       └── TransactionsScreen.tsx   # Searchable/filterable transaction list
└── supabase/
    └── migrations/
        └── ...create_agri_expenses_table.sql  # The SQL to create the database table
```

---

## How to Make Changes

### Adding a New Sub-Category

Open `src/lib/categories.ts`. Find the category you want to change and add the sub-category name to its `subCategories` array. If it should be treated as income, also add it to `incomeSubCategories`.

### Changing Colors

Each category in `src/lib/categories.ts` has a `color` property (like `'from-emerald-500 to-green-600'`). These are Tailwind gradient classes. You can change them to any Tailwind color combination.

### Changing the App Theme

The main green theme is set in `src/index.css` under `:root` variables and in the gradient classes used throughout the screens. Search for `green-700` or `emerald-900` to find and replace colors.

---

## Troubleshooting

**App shows "Loading..." forever:**
- Check that your `.env` file has the correct Supabase URL and anon key
- Check that you ran the SQL in Supabase SQL Editor successfully
- Check that the table name is exactly `agri_expenses` (all lowercase, with underscore)

**Transactions not saving:**
- Make sure the amount is greater than 0
- Make sure you picked both a parent category and a sub-category
- Check the browser console for error messages (F12 → Console)

**Vercel deployment fails:**
- Make sure you added both environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) in Vercel
- Make sure the values do not have extra spaces or quotes

**App looks like a website, not an app:**
- Open it in Chrome on Android and use "Add to Home screen"
- The app is designed for phone screens (max width 448px). On desktop it will appear as a narrow phone-sized column

---

## Quick Reference

| What | Where |
|---|---|
| Database | Supabase (free tier) |
| Database table name | `agri_expenses` |
| Frontend framework | React + TypeScript + Vite |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| Hosting | Vercel (free tier) |
| Build command | `npm run build` |
| Output folder | `dist/` |
