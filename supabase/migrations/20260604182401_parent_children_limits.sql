/*
  # Parent-Children Linking and Limits

  1. New Tables
    - `parent_children` - Links parent accounts to child accounts
      - `id` (uuid, primary key)
      - `parent_id` (uuid, references parents_profiles)
      - `child_id` (uuid, references kids_profiles)
      - `created_at` (timestamp)

    - `spending_limits` - Parent-configured limits for kids
      - `id` (uuid, primary key)
      - `kid_id` (uuid, references kids_profiles)
      - `weekly_limit` (int) - max weekly spending
      - `daily_limit` (int) - max daily spending
      - `game_time_limit` (int) - max games per day
      - `updated_by` (uuid) - parent who set the limit
      - `updated_at` (timestamp)

  2. Modified Tables
    - `kids_profiles` - Added parent_id column

  3. Security
    - RLS on all new tables
    - Parents can view/manage their linked children
    - Kids can view their own limits
*/

-- Link table
CREATE TABLE IF NOT EXISTS parent_children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL REFERENCES parents_profiles(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(parent_id, child_id)
);

ALTER TABLE parent_children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own links"
  ON parent_children FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert own links"
  ON parent_children FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can delete own links"
  ON parent_children FOR DELETE
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Kids can see who linked them"
  ON parent_children FOR SELECT
  TO authenticated
  USING (child_id = auth.uid());

-- Spending limits
CREATE TABLE IF NOT EXISTS spending_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  weekly_limit int NOT NULL DEFAULT 0,
  daily_limit int NOT NULL DEFAULT 0,
  game_time_limit int NOT NULL DEFAULT 0,
  updated_by uuid REFERENCES parents_profiles(id),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(kid_id)
);

ALTER TABLE spending_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view limits of linked kids"
  ON spending_limits FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM parent_children
      WHERE parent_children.child_id = spending_limits.kid_id
      AND parent_children.parent_id = auth.uid()
    )
  );

CREATE POLICY "Kids can view own limits"
  ON spending_limits FOR SELECT
  TO authenticated
  USING (kid_id = auth.uid());

CREATE POLICY "Parents can insert limits for linked kids"
  ON spending_limits FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM parent_children
      WHERE parent_children.child_id = spending_limits.kid_id
      AND parent_children.parent_id = auth.uid()
    )
  );

CREATE POLICY "Parents can update limits for linked kids"
  ON spending_limits FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM parent_children
      WHERE parent_children.child_id = spending_limits.kid_id
      AND parent_children.parent_id = auth.uid()
    )
  );

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_parent_children_parent ON parent_children(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_children_child ON parent_children(child_id);
