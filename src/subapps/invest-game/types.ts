export type AssetType = 'piggybank' | 'deposit' | 'stocks';

export interface AssetChoice {
  id: AssetType;
  name: string;
  description: string;
  icon: string;
  minReturn: number;
  maxReturn: number;
  riskLevel: 'none' | 'low' | 'high';
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface TurnResult {
  turn: number;
  asset: AssetType;
  amountInvested: number;
  returnRate: number;
  profit: number;
  newTotal: number;
}

export interface GameState {
  phase: 'intro' | 'playing' | 'summary';
  currentTurn: number;
  totalTurns: number;
  balance: number;
  perTurnBudget: number;
  history: TurnResult[];
  portfolio: Record<AssetType, number>;
  diversificationTip: string | null;
}
