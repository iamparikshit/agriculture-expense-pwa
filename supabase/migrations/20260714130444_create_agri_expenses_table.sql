/*
# Create agri_expenses table (single-tenant, no auth)

## Purpose
Stores agriculture expense and income transactions for an Android-style PWA.
Each transaction belongs to one of 5 parent categories (4 farms + Cow Expense)
and a sub-category that depends on the parent. Transactions whose sub-category
is "Income" / "income" are treated as income (profit); all others are expenses.

## New Tables
- `agri_expenses`
  - `id` (uuid, primary key)
  - `parent_category` (text, not null) — one of:
      'Renukapur Farm', 'Shabaspur Farm', 'Dhanaj Farm', 'Sitafal Farm', 'Cow Expense'
  - `sub_category` (text, not null) — sub-category name (varies by parent)
  - `amount` (numeric(12,2), not null) — always positive; sign is determined by is_income
  - `is_income` (boolean, not null default false) — true when this row is income/profit
  - `description` (text, nullable) — optional note
  - `date` (date, not null) — the transaction date (used for yearly/monthly grouping)
  - `created_at` (timestamptz, default now())

## Security
- RLS enabled on `agri_expenses`.
- Single-tenant app with no sign-in: allow anon + authenticated full CRUD
  (USING (true) / WITH CHECK (true)) because the data is intentionally shared.
*/

CREATE TABLE IF NOT EXISTS agri_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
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

ALTER TABLE agri_expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_agri_expenses" ON agri_expenses;
CREATE POLICY "anon_select_agri_expenses" ON agri_expenses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_agri_expenses" ON agri_expenses;
CREATE POLICY "anon_insert_agri_expenses" ON agri_expenses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_agri_expenses" ON agri_expenses;
CREATE POLICY "anon_update_agri_expenses" ON agri_expenses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_agri_expenses" ON agri_expenses;
CREATE POLICY "anon_delete_agri_expenses" ON agri_expenses FOR DELETE
  TO anon, authenticated USING (true);
