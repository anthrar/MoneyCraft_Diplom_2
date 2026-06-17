import { AssetType, TurnResult, GameState } from './types';
import { ASSETS, TOTAL_TURNS, PER_TURN_BUDGET, STARTING_BALANCE, DIVERSIFICATION_TIPS } from './constants';

export function calculateReturn(assetId: AssetType): number {
  const asset = ASSETS.find(a => a.id === assetId)!;
  if (asset.minReturn === asset.maxReturn) return asset.minReturn;
  const range = asset.maxReturn - asset.minReturn;
  const roll = Math.random();
  if (assetId === 'stocks') {
    return roll < 0.45 ? asset.minReturn : (asset.minReturn + range * (0.4 + Math.random() * 0.6));
  }
  return asset.minReturn + Math.random() * range;
}

export function createInitialState(): GameState {
  return {
    phase: 'intro',
    currentTurn: 0,
    totalTurns: TOTAL_TURNS,
    balance: STARTING_BALANCE,
    perTurnBudget: PER_TURN_BUDGET,
    history: [],
    portfolio: { piggybank: 0, deposit: 0, stocks: 0 },
    diversificationTip: null,
  };
}

export function processTurn(
  state: GameState,
  allocation: Record<AssetType, number>
): { newState: GameState; turnResults: TurnResult[] } {
  const turnResults: TurnResult[] = [];
  let totalProfit = 0;

  for (const assetId of Object.keys(allocation) as AssetType[]) {
    const amount = allocation[assetId];
    if (amount <= 0) continue;

    const returnRate = calculateReturn(assetId);
    const profit = Math.round(amount * returnRate);
    totalProfit += profit;

    turnResults.push({
      turn: state.currentTurn + 1,
      asset: assetId,
      amountInvested: amount,
      returnRate,
      profit,
      newTotal: amount + profit,
    });
  }

  const usedAssets = (Object.keys(allocation) as AssetType[]).filter(
    k => allocation[k] > 0
  );

  let diversificationTip: string | null = null;
  if (usedAssets.length === 1 && state.currentTurn >= 2) {
    diversificationTip = DIVERSIFICATION_TIPS[state.currentTurn % DIVERSIFICATION_TIPS.length];
  }

  const newPortfolio = { ...state.portfolio };
  for (const assetId of usedAssets) {
    const result = turnResults.find(r => r.asset === assetId);
    if (result) {
      newPortfolio[assetId] += result.newTotal;
    }
  }

  const newBalance = state.balance + totalProfit;

  const nextTurn = state.currentTurn + 1;
  const newState: GameState = {
    ...state,
    currentTurn: nextTurn,
    balance: newBalance,
    history: [...state.history, ...turnResults],
    portfolio: newPortfolio,
    diversificationTip,
    phase: nextTurn >= TOTAL_TURNS ? 'summary' : 'playing',
  };

  return { newState, turnResults };
}

export function getSummaryData(state: GameState) {
  const totalInvested = state.history.reduce((s, h) => s + h.amountInvested, 0);
  const totalProfit = state.balance;
  const byAsset: Record<AssetType, { invested: number; returned: number; count: number }> = {
    piggybank: { invested: 0, returned: 0, count: 0 },
    deposit: { invested: 0, returned: 0, count: 0 },
    stocks: { invested: 0, returned: 0, count: 0 },
  };

  for (const h of state.history) {
    byAsset[h.asset].invested += h.amountInvested;
    byAsset[h.asset].returned += h.newTotal;
    byAsset[h.asset].count += 1;
  }

  const uniqueAssets = (Object.keys(byAsset) as AssetType[]).filter(
    a => byAsset[a].count > 0
  ).length;

  return { totalInvested, totalProfit, byAsset, uniqueAssets };
}
