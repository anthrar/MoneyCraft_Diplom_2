/*
  # Kids Cabin Schema

  1. New Tables
    - `kids_profiles` - Child user profiles linked to Supabase auth
      - `id` (uuid, references auth.users)
      - `username` (text) - display name
      - `avatar` (text) - selected avatar emoji
      - `level` (int) - current level
      - `stars` (int) - total stars earned
      - `created_at` (timestamp)

    - `wallets` - Virtual wallet for each child
      - `id` (uuid, primary key)
      - `kid_id` (uuid, references kids_profiles)
      - `balance` (int) - current coin balance
      - `total_earned` (int) - total coins ever earned
      - `updated_at` (timestamp)

    - `wallet_transactions` - Transaction history
      - `id` (uuid, primary key)
      - `kid_id` (uuid)
      - `amount` (int) - positive=earn, negative=spend
      - `reason` (text) - description
      - `created_at` (timestamp)

    - `dreams` - Piggy bank savings goals
      - `id` (uuid, primary key)
      - `kid_id` (uuid)
      - `title` (text)
      - `description` (text)
      - `image_url` (text)
      - `target_amount` (int)
      - `saved_amount` (int)
      - `is_achieved` (boolean)
      - `created_at` (timestamp)

    - `game_scores` - Mini-game results
      - `id` (uuid, primary key)
      - `kid_id` (uuid)
      - `game_name` (text)
      - `score` (int)
      - `coins_earned` (int)
      - `created_at` (timestamp)

  2. Security
    - RLS enabled on all tables
    - Children can only access their own data
*/

-- Kids profiles
CREATE TABLE IF NOT EXISTS kids_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL DEFAULT '',
  avatar text NOT NULL DEFAULT '🦊',
  level int NOT NULL DEFAULT 1,
  stars int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE kids_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own profile"
  ON kids_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Kids can update own profile"
  ON kids_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Kids can insert own profile"
  ON kids_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Wallets
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  balance int NOT NULL DEFAULT 0,
  total_earned int NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own wallet"
  ON wallets FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can update own wallet"
  ON wallets FOR UPDATE
  TO authenticated
  USING (auth.uid() = kid_id)
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own wallet"
  ON wallets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);

-- Wallet transactions
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  amount int NOT NULL DEFAULT 0,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own transactions"
  ON wallet_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own transactions"
  ON wallet_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);

-- Dreams (savings goals)
CREATE TABLE IF NOT EXISTS dreams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  target_amount int NOT NULL DEFAULT 100,
  saved_amount int NOT NULL DEFAULT 0,
  is_achieved boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE dreams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own dreams"
  ON dreams FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own dreams"
  ON dreams FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can update own dreams"
  ON dreams FOR UPDATE
  TO authenticated
  USING (auth.uid() = kid_id)
  WITH CHECK (auth.uid() = kid_id);

CREATE POLICY "Kids can delete own dreams"
  ON dreams FOR DELETE
  TO authenticated
  USING (auth.uid() = kid_id);

-- Game scores
CREATE TABLE IF NOT EXISTS game_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id uuid NOT NULL REFERENCES kids_profiles(id) ON DELETE CASCADE,
  game_name text NOT NULL DEFAULT '',
  score int NOT NULL DEFAULT 0,
  coins_earned int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids can view own scores"
  ON game_scores FOR SELECT
  TO authenticated
  USING (auth.uid() = kid_id);

CREATE POLICY "Kids can insert own scores"
  ON game_scores FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = kid_id);
