import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type KidProfile = {
  id: string;
  username: string;
  avatar: string;
  level: number;
  stars: number;
  role: string;
  created_at: string;
};

export type ParentProfile = {
  id: string;
  name: string;
  email: string;
  notification_enabled: boolean;
  created_at: string;
};

export type Wallet = {
  id: string;
  kid_id: string;
  balance: number;
  total_earned: number;
  updated_at: string;
};

export type WalletTransaction = {
  id: string;
  kid_id: string;
  amount: number;
  reason: string;
  created_at: string;
};

export type Dream = {
  id: string;
  kid_id: string;
  title: string;
  description: string;
  image_url: string;
  target_amount: number;
  saved_amount: number;
  is_achieved: boolean;
  created_at: string;
};

export type GameScore = {
  id: string;
  kid_id: string;
  game_name: string;
  score: number;
  coins_earned: number;
  created_at: string;
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  created_at: string;
};

export type MiniGame = {
  id: string;
  topic_id: string;
  title: string;
  description: string;
  game_type: string;
  order: number;
  created_at: string;
};

export type GameProgress = {
  id: string;
  kid_id: string;
  game_id: string;
  completed: boolean;
  stars: number;
  coins_earned: number;
  last_played: string;
  attempts: number;
};

export type IncomeExpenseRecord = {
  id: string;
  kid_id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  created_at: string;
};

export type ParentChild = {
  id: string;
  parent_id: string;
  child_id: string;
  created_at: string;
};

export type SpendingLimit = {
  id: string;
  kid_id: string;
  weekly_limit: number;
  daily_limit: number;
  game_time_limit: number;
  updated_by: string;
  updated_at: string;
};
