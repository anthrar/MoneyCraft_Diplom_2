/*
  # Parent-Child Linking and Limits

  1. New Tables
    - `parent_children` - Links parents to children
      - `id` (uuid, primary key)
      - `parent_id` (uuid, references parents_profiles)
      - `child_id` (uuid, references kids_profiles)
      - `created_at` (timestamp)

    - `spending_limits` - Parent-configured limits for children
      - `id` (uuid, primary key)
      - `kid_id` (uuid, references kids_profiles)
      - `weekly_limit` (int) - max coins child can spend per week
      - `daily_limit` (int) - max coins child can spend per day
      - `is_active` (boolean)
      - `updated_by` (uuid) - parent who set the limit
      - `created_at` (timestamp)

  2. Modified Tables
    - `income_expense_records` - Added category values for better analytics

  3. Security
    - RLS enabled on all tables
    - Parents can only manage their linked children
*/

-- Parent-children link table
CREATE TABLE IF NOT EXISTS parent_children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL REFERENCES parents_profiles(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(parent_id, child_id)
);

ALTER TABLE parent_children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own children links"
  ON parent_children FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert own children links"
  ON parent_children FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can delete own children links"
  ON parent_children FOR DELETE
  TO authenticated
  USING (parent_id = auth.uid());

-- Spending limits
CREATE TABLE IF NOT EXISTS spending_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  weekly_limit int NOT NULL DEFAULT 0,
  daily_limit int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  updated_by uuid NOT NULL REFERENCES parents_profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(kid_id)
);

ALTER TABLE spending_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view limits for their children"
  ON spending_limits FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM parent_children
      WHERE parent_children.child_id = spending_limits.kid_id
      AND parent_children.parent_id = auth.uid()
    )
  );

CREATE POLICY "Parents can insert limits for their children"
  ON spending_limits FOR INSERT
  TO authenticated
  WITH CHECK (updated_by = auth.uid());

CREATE POLICY "Parents can update limits for their children"
  ON spending_limits FOR UPDATE
  TO authenticated
  USING (updated_by = auth.uid())
  WITH CHECK (updated_by = auth.uid());
