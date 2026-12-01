// v273: HAMSTER BATTLE - the battle plays like Hamster Kombat now (user:
// "make the battle like hamster air drop"). This module is the single
// source of the tap-game math so the card (hamster-battle.tsx), the
// localStorage state and any future surface can never disagree.
//
// The economy (deliberately simple and public, mirroring the arena's
// "public formulas" convention):
//   coins     Battle Coins, the game currency. Tapping the hustler earns
//             coinsPerTap = multitap level (starts at 1). Each tap burns
//             1 energy.
//   energy    max = 500 + (energyLimit - 1) * 250, starts full. Regenerates
//             at the recharge level per second (1/s base). At 0 energy the
//             taps stop earning until it refills.
//   profit    passive income = multitap*240 + energyLimit*180 +
//             recharge*120 coins PER HOUR, accrued every second (fractional
//             part carried so slow rates still pay out) and while away
//             offline up to a 3h cap.
//   boosters  Multitap / Energy Limit / Recharge Speed. Cost of the NEXT
//             level = 500 * current level (500, 1000, 1500 ...).
//   leagues   Bronze -> Silver -> Gold -> Platinum -> Diamond -> Epic ->
//             Legendary -> Master, keyed to the LIFETIME level the arena
//             already computes (2 levels per league, unbounded top).
//   airdrop   the season chest fills with the player's REAL weekly XP:
//             AIRDROP_TARGET XP = full chest, claiming grants AIRDROP_REWARD
//             coins ONCE per season (claimedSeason guard in the state).
//
// State lives in localStorage (same pattern as the equipped stickers:
// client-local, zero schema changes, zero new endpoints, guests can play).
import { levelOf } from './arena'

export interface HamsterState {
  coins: number
  energy: number
  multitap: number
  energyLimit: number
  recharge: number
  carry: number // fractional coin carry so slow profit rates still pay out
  lastTick: number // epoch ms of the last accrual (0 = never initialized)
  claimedSeason: number // the season whose airdrop was claimed (0 = none)
}

export const HAMSTER_STORAGE_KEY = 'circub.hamster-battle'
export const TAP_ENERGY_COST = 1
export const MAX_ENERGY_BASE = 500
export const MAX_ENERGY_STEP = 250
export const PROFIT_MULTITAP_PER_LEVEL = 240
export const PROFIT_ENERGY_PER_LEVEL = 180
export const PROFIT_RECHARGE_PER_LEVEL = 120
export const BOOSTER_COST_STEP = 500
export const OFFLINE_CAP_HOURS = 3
export const AIRDROP_TARGET = 400 // weekly XP that fills the chest
export const AIRDROP_REWARD = 5000

export type BoosterKey = 'multitap' | 'energyLimit' | 'recharge'

export function defaultHamsterState(): HamsterState {
  return {
    coins: 0,
    energy: MAX_ENERGY_BASE,
    multitap: 1,
    energyLimit: 1,
    recharge: 1,
    carry: 0,
    lastTick: 0,
    claimedSeason: 0,
  }
}

function sanitize(raw: unknown): HamsterState {
  const d = defaultHamsterState()
  if (!raw || typeof raw !== 'object') return d
  const r = raw as Record<string, unknown>
  const num = (v: unknown, def: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : def)
  return {
    coins: num(r.coins, d.coins),
    energy: num(r.energy, d.energy),
    multitap: Math.max(1, num(r.multitap, d.multitap)),
    energyLimit: Math.max(1, num(r.energyLimit, d.energyLimit)),
    recharge: Math.max(1, num(r.recharge, d.recharge)),
    carry: Math.max(0, num(r.carry, d.carry)),
    lastTick: typeof r.lastTick === 'number' && Number.isFinite(r.lastTick) ? r.lastTick : 0,
    claimedSeason: Math.max(0, Math.floor(num(r.claimedSeason, d.claimedSeason))),
  }
}

/** Read the client-local state. Server render and private-mode get the default. */
export function readHamsterState(): HamsterState {
  if (typeof window === 'undefined') return defaultHamsterState()
  try {
    const raw = window.localStorage.getItem(HAMSTER_STORAGE_KEY)
    const state = sanitize(raw ? JSON.parse(raw) : null)
    // A never-initialized state starts its clock NOW (no free offline loot).
    if (state.lastTick <= 0) state.lastTick = Date.now()
    return state
  } catch {
    const d = defaultHamsterState()
    d.lastTick = Date.now()
    return d
  }
}

export function writeHamsterState(state: HamsterState): void {
  if (typeof window === 'undefined') return
  try { window.localStorage.setItem(HAMSTER_STORAGE_KEY, JSON.stringify(state)) } catch { /* private mode */ }
}

/** Coins earned per tap. */
export function coinsPerTap(state: HamsterState): number {
  return Math.max(1, Math.floor(state.multitap))
}

/** Energy ceiling for the current Energy Limit level. */
export function maxEnergy(state: HamsterState): number {
  const l = Math.max(1, Math.floor(state.energyLimit))
  return MAX_ENERGY_BASE + (l - 1) * MAX_ENERGY_STEP
}

/** Energy regenerated per second (the recharge level IS the rate). */
export function energyRegenPerSec(state: HamsterState): number {
  return Math.max(1, Math.floor(state.recharge))
}

/** Passive Battle Coins per hour from the current booster levels. */
export function profitPerHour(state: HamsterState): number {
  return Math.max(1, Math.floor(state.multitap)) * PROFIT_MULTITAP_PER_LEVEL
    + Math.max(1, Math.floor(state.energyLimit)) * PROFIT_ENERGY_PER_LEVEL
    + Math.max(1, Math.floor(state.recharge)) * PROFIT_RECHARGE_PER_LEVEL
}

/** Cost of boosting `key` from its current level to level+1. */
export function boosterCost(key: BoosterKey, state: HamsterState): number {
  const level = Math.max(1, Math.floor(state[key]))
  return BOOSTER_COST_STEP * level
}

/**
 * Advance the state to `now`: refill energy at the regen rate and pay the
 * passive profit for the elapsed time (capped at OFFLINE_CAP_HOURS). The
 * fractional part of the profit is carried in the state so slow rates
 * still pay out whole coins as they accumulate.
 */
export function accrue(state: HamsterState, now: number): { state: HamsterState; earned: number; regenerated: number } {
  const last = state.lastTick > 0 ? state.lastTick : now
  const dtSec = Math.max(0, Math.min((now - last) / 1000, OFFLINE_CAP_HOURS * 3600))
  const regenerated = Math.floor(dtSec) * energyRegenPerSec(state)
  const raw = state.carry + (profitPerHour(state) * dtSec) / 3600
  const earned = Math.floor(raw)
  const carry = raw - earned
  return {
    state: {
      ...state,
      energy: Math.min(maxEnergy(state), state.energy + regenerated),
      coins: state.coins + earned,
      carry,
      lastTick: now,
    },
    earned,
    regenerated,
  }
}

// The league ladder - Hamster-style ranks keyed to the arena's lifetime
// level (levelOf from the shared game math), 2 levels per league.
export interface HamsterLeague {
  name: string
  minLevel: number
  chipClass: string
}

export const LEAGUES: HamsterLeague[] = [
  { name: 'Bronze', minLevel: 1, chipClass: 'bg-amber-600/15 border-amber-500/40 text-amber-400' },
  { name: 'Silver', minLevel: 3, chipClass: 'bg-slate-300/15 border-slate-300/40 text-slate-200' },
  { name: 'Gold', minLevel: 5, chipClass: 'bg-yellow-400/15 border-yellow-400/40 text-yellow-300' },
  { name: 'Platinum', minLevel: 7, chipClass: 'bg-cyan-400/15 border-cyan-400/40 text-cyan-300' },
  { name: 'Diamond', minLevel: 9, chipClass: 'bg-sky-400/15 border-sky-400/40 text-sky-300' },
  { name: 'Epic', minLevel: 11, chipClass: 'bg-violet-400/15 border-violet-400/40 text-violet-300' },
  { name: 'Legendary', minLevel: 13, chipClass: 'bg-fuchsia-400/15 border-fuchsia-400/40 text-fuchsia-300' },
  { name: 'Master', minLevel: 15, chipClass: 'bg-rose-400/15 border-rose-400/40 text-rose-300' },
]

/** The league a lifetime level sits in, with progress toward the next one. */
export function leagueOf(level: number): { league: HamsterLeague; next: HamsterLeague | null; into: number; need: number; pct: number } {
  const l = Math.max(1, Math.floor(Number(level) || 1))
  let idx = 0
  for (let i = 0; i < LEAGUES.length; i++) if (l >= LEAGUES[i].minLevel) idx = i
  const league = LEAGUES[idx]
  const next = idx + 1 < LEAGUES.length ? LEAGUES[idx + 1] : null
  const bandStart = league.minLevel
  const bandEnd = next ? next.minLevel : league.minLevel + 2
  const into = Math.max(0, l - bandStart)
  const need = Math.max(1, bandEnd - bandStart)
  return { league, next, into, need, pct: Math.min(100, Math.round((into / need) * 100)) }
}

/**
 * The airdrop chest: fills with the player's REAL weekly XP. Full at
 * AIRDROP_TARGET; claimable once per season (the caller passes the season
 * number and the state's claimedSeason guard makes it single-shot).
 */
export function airdropPctOf(weeklyXp: number): number {
  const xp = Math.max(0, Number(weeklyXp) || 0)
  return Math.min(100, Math.round((xp / AIRDROP_TARGET) * 100))
}

/** 18400 -> "18.4K" for the big balance (compact past 100k, full below). */
export function formatCoins(n: number): string {
  const v = Math.max(0, Math.floor(Number(n) || 0))
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (v >= 100_000) return `${(v / 1_000).toFixed(1).replace(/\.0$/, '')}K`
  return v.toLocaleString('en-US')
}

// Re-exported so the card (and probes via the UI) read ONE truth about the
// lifetime level the league ladder keys off.
export { levelOf }
