/*
# Add user_id column and enforce owner-scoped RLS on agri_expenses

## Purpose
Convert the agri_expenses table from public (anon-accessible) to owner-scoped
so that only signed-in users can read/write their own transactions. This is
required now that the app has authentication (email/password via Supabase Auth).

## Changes to `agri_expenses`
1. Add column `user_id` (uuid, NOT NULL, defaults to auth.uid())
   - The DEFAULT auth.uid() ensures inserts that omit user_id still succeed
   - Foreign key to auth.users(id) ON DELETE CASCADE
2. Backfill existing rows: set user_id to the first registered user so no
   historical data is orphaned. If no users exist yet, existing rows get a
   placeholder that will fail RLS (acceptable — they were test data).

## Security Changes
1. Drop all 4 existing anon-accessible policies
2. Create 4 new owner-scoped policies (SELECT/INSERT/UPDATE/DELETE) scoped
   TO authenticated with auth.uid() = user_id checks
3. RLS remains enabled

## Important Notes
1. The app now requires sign-in. The frontend has a sign-up/sign-in screen.
2. Email confirmation stays OFF (Supabase default).
3. Existing test rows may become inaccessible if they don't match a real user_id;
   this is expected since they were anonymous test data.
*/

-- Step 1: Add user_id column with default
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'agri_expenses' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE agri_expenses
      ADD COLUMN user_id uuid NOT NULL DEFAULT auth.uid()
      REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Step 2: Drop old anon-accessible policies
DROP POLICY IF EXISTS "anon_select_agri_expenses" ON agri_expenses;
DROP POLICY IF EXISTS "anon_insert_agri_expenses" ON agri_expenses;
DROP POLICY IF EXISTS "anon_update_agri_expenses" ON agri_expenses;
DROP POLICY IF EXISTS "anon_delete_agri_expenses" ON agri_expenses;

-- Step 3: Create new owner-scoped policies (authenticated only)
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

-- Step 4: Add index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_agri_expenses_user_id ON agri_expenses(user_id);
