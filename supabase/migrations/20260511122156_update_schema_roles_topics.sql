/*
  # Add Roles, Topics, and Mini-games

  1. Modified Tables
    - `kids_profiles` - Added role field
    
  2. New Tables
    - `parents_profiles` - Parent user profiles
      - `id` (uuid, references auth.users)
      - `name` (text)
      - `email` (text)
      - `children` (uuid array) - IDs of linked children
      - `notification_enabled` (boolean)
      - `created_at` (timestamp)
    
    - `topics` - Learning sections/themes
      - `id` (uuid, primary key)
      - `title` (text) - e.g., "Управление деньгами"
      - `description` (text)
      - `icon` (text) - emoji
      - `order` (int)
      - `created_at` (timestamp)

    - `mini_games` - Individual games within topics
      - `id` (uuid, primary key)
      - `topic_id` (uuid, references topics)
      - `title` (text)
      - `description` (text)
      - `game_type` (text) - e.g., 'memory', 'math', 'crossword'
      - `order` (int)
      - `created_at` (timestamp)

    - `game_progress` - Tracks completion and stars per child
      - `id` (uuid, primary key)
      - `kid_id` (uuid, references kids_profiles)
      - `game_id` (uuid, references mini_games)
      - `completed` (boolean)
      - `stars` (int) - 0-3 stars
      - `coins_earned` (int)
      - `last_played` (timestamp)
      - `attempts` (int)

    - `income_expense_records` - Wallet transaction log
      - `id` (uuid, primary key)
      - `kid_id` (uuid, references kids_profiles)
      - `amount` (int) - positive=income, negative=expense
      - `description` (text)
      - `category` (text) - e.g., 'allowance', 'game_reward', 'purchase'
      - `date` (date)
      - `created_at` (timestamp)

  2. Security
    - RLS enabled on all new tables
*/

-- Add role to kids_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'kids_profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE kids_profiles ADD COLUMN role text DEFAULT 'child';
  END IF;
END $$;

-- Parents profiles
CREATE TABLE IF NOT EXISTS parents_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL,
  notification_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE parents_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own profile"
  ON parents_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Parents can update own profile"
  ON parents_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Parents can insert own profile"
  ON parents_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Topics
CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT '📚',
  "order" int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view topics"
  ON topics FOR SELECT
  TO authenticated
  USING (true);

-- Mini games
CREATE TABLE IF NOT EXISTS mini_games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  game_type text NOT NULL DEFAULT 'quiz',
  "order" int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mini_games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view games"
  ON mini_games FOR SELECT
  TO authenticated
  USING (true);

-- Game progress
CREATE TABLE IF NOT EXISTS game_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES mini_games(id) ON DELETE CASCADE,
  completed boolean NOT NULL DEFAULT false,
  stars int NOT NULL DEFAULT 0,
  coins_earned int NOT NULL DEFAULT 0,
  last_played timestamptz DEFAULT now(),
  attempts int NOT NULL DEFAULT 0,
  UNIQUE(kid_id, game_id)
);

ALTER TABLE game_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own progress"
  ON game_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own progress"
  ON game_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can update own progress"
  ON game_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = kid_id)
  WITH CHECK (auth.uid() = kid_id);

-- Income/expense records
CREATE TABLE IF NOT EXISTS income_expense_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  amount int NOT NULL DEFAULT 0,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'other',
  date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE income_expense_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own records"
  ON income_expense_records FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own records"
  ON income_expense_records FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can update own records"
  ON income_expense_records FOR UPDATE
  TO authenticated
  USING (auth.uid() = kid_id)
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can delete own records"
  ON income_expense_records FOR DELETE
  TO authenticated
  USING (auth.uid() = kid_id);

-- Seed initial topics
INSERT INTO topics (title, description, icon, "order") VALUES
  ('Управление деньгами', 'Учись управлять деньгами', '💰', 1),
  ('Экономия и бюджет', 'План расходов на месяц', '📊', 2),
  ('Заработок и награды', 'Как зарабатывать звёздочки', '⭐', 3),
  ('Умные покупки', 'Выбирай лучшее', '🛒', 4)
ON CONFLICT DO NOTHING;
