import { MARKET_NEWS } from './newsData';
import type { MarketNews } from './newsData';

export const START_CASH = 100_000_000;
export const SESSION_SECONDS = 180;
export const MIN_PRICE = 100;
export const LOT_SIZE = 100;
export const MAX_HISTORY = 140;

export interface MarketState {
  price: number;
  history: number[];
  cash: number;
  lots: number;
  avgCost: number;
  realizedPl: number;
  elapsedSec: number;
  activeNews: MarketNews | null;
  newsLeftSec: number;
  trades: number;
  flash: 'buy' | 'sell' | null;
}

export function createMarket(): MarketState {
  const startPrice = 5_000;
  const history: number[] = [];
  for (let i = 0; i < 40; i++) {
    history.push(startPrice + Math.round((Math.random() - 0.5) * 160));
  }
  return {
    price: history[history.length - 1] ?? startPrice,
    history,
    cash: START_CASH,
    lots: 0,
    avgCost: 0,
    realizedPl: 0,
    elapsedSec: 0,
    activeNews: MARKET_NEWS[0] ?? null,
    newsLeftSec: 8,
    trades: 0,
    flash: null,
  };
}

function gaussianLike(): number {
  return (Math.random() + Math.random() + Math.random() - 1.5) * 1.4;
}

export function stepMarketPrice(state: MarketState, dtSec: number): void {
  state.elapsedSec = Math.min(SESSION_SECONDS, state.elapsedSec + dtSec);
  state.newsLeftSec -= dtSec;
  if (state.newsLeftSec <= 0) {
    const pick = MARKET_NEWS[Math.floor(Math.random() * MARKET_NEWS.length)] ?? MARKET_NEWS[0]!;
    state.activeNews = pick;
    state.newsLeftSec = pick.durationSec;
  }

  const drift = state.activeNews?.drift ?? 0;
  const vol = state.activeNews?.volatility ?? 0.018;
  const shock = drift * dtSec + vol * Math.sqrt(Math.max(0.01, dtSec)) * gaussianLike();
  const next = Math.max(MIN_PRICE, Math.round(state.price * (1 + shock)));
  state.price = next;
  state.history.push(next);
  if (state.history.length > MAX_HISTORY) {
    state.history.shift();
  }
}

export function costPerLot(price: number): number {
  return price * LOT_SIZE;
}

export function buyFraction(state: MarketState, fraction: number): MarketState {
  const unit = costPerLot(state.price);
  const budget = state.cash * fraction;
  const lots = Math.floor(budget / unit);
  if (lots <= 0) return state;
  const spend = lots * unit;
  const prevCostTotal = state.lots * LOT_SIZE * state.avgCost;
  const nextLots = state.lots + lots;
  const nextAvg = (prevCostTotal + spend) / (nextLots * LOT_SIZE);
  return {
    ...state,
    cash: state.cash - spend,
    lots: nextLots,
    avgCost: nextAvg,
    trades: state.trades + 1,
    flash: 'buy',
  };
}

export function sellFraction(state: MarketState, fraction: number): MarketState {
  if (state.lots <= 0) return state;
  const lots = fraction >= 1 ? state.lots : Math.max(1, Math.floor(state.lots * fraction));
  const clamped = Math.min(state.lots, lots);
  const revenue = clamped * costPerLot(state.price);
  const costBasis = clamped * LOT_SIZE * state.avgCost;
  const nextLots = state.lots - clamped;
  return {
    ...state,
    cash: state.cash + revenue,
    lots: nextLots,
    avgCost: nextLots === 0 ? 0 : state.avgCost,
    realizedPl: state.realizedPl + (revenue - costBasis),
    trades: state.trades + 1,
    flash: 'sell',
  };
}

export function netWorth(state: MarketState): number {
  return state.cash + state.lots * costPerLot(state.price);
}

export function unrealizedPl(state: MarketState): number {
  if (state.lots === 0) return 0;
  return state.lots * LOT_SIZE * (state.price - state.avgCost);
}
