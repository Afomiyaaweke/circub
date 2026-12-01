'use client'

// v273: HAMSTER BATTLE - the battle plays like Hamster Kombat now (user:
// "make the battle like hamster air drop"). ONE card, mounted by
// quest-feed.tsx right under the Weekly Hustle Battle:
//
//   header      the Battle Coin balance (big, gold) + league chip + profit
//               per hour chip
//   tap zone    the hustler - a big tappable hamster. Every tap earns
//               coinsPerTap Battle Coins, burns 1 energy, pops a floating
//               "+N" at the tap point and squishes the mascot. At 0 energy
//               the taps stop earning until the bar refills.
//   energy bar  lightning + "x / y" + "+N/s" regen label
//   boosters    Multitap (+1 coin/tap) · Energy Limit (+250 max) ·
//               Recharge Speed (+1/s) - bought with coins, one level per
//               purchase, cost = 500 x current level
//   airdrop     the SEASON chest fills with the player's REAL weekly XP
//               (400 XP = full) and pays +5,000 coins ONCE per season
//
// The economy is client-local (localStorage via lib/hamster) - zero schema
// changes, zero new endpoints, guests can tap too. The REAL weekly battle
// (XP leaderboard + duel voting) stays in the cards below.

import { useEffect, useRef, useState } from 'react'
import { Coins, Zap, BatteryCharging, Timer, Crown, Swords, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { avatarSrc } from '@/lib/fighters'
import {
  TAP_ENERGY_COST, AIRDROP_TARGET, AIRDROP_REWARD,
  PROFIT_MULTITAP_PER_LEVEL, PROFIT_ENERGY_PER_LEVEL, PROFIT_RECHARGE_PER_LEVEL,
  defaultHamsterState, readHamsterState, writeHamsterState,
  coinsPerTap, maxEnergy, energyRegenPerSec, profitPerHour, boosterCost, accrue,
  leagueOf, airdropPctOf, formatCoins,
  type BoosterKey, type HamsterState,
} from '@/lib/hamster'

const AVATAR_COLORS: Record<string, string> = {
  teal: 'bg-teal-600', blue: 'bg-blue-600', green: 'bg-emerald-600', red: 'bg-red-600',
  purple: 'bg-purple-600', orange: 'bg-orange-600', pink: 'bg-pink-600', amber: 'bg-amber-600',
}

interface Float {
  id: number
  x: number
  y: number
  n: number
}

interface HamsterBattleProps {
  // The viewer's arena row (null for guests) - carries the weekly XP that
  // fills the airdrop chest + the lifetime level that drives the league.
  me: { level: number; weeklyXp: number; name: string; avatarColor: string; profilePicture: string | null } | null
  // The season number (ISO week) - claiming the airdrop is once per season.
  season: number
}

const BOOSTERS: Array<{ key: BoosterKey; name: string; icon: typeof Zap; effect: string; rate: number }> = [
  { key: 'multitap', name: 'Multitap', icon: Zap, effect: '+1 coin per tap', rate: PROFIT_MULTITAP_PER_LEVEL },
  { key: 'energyLimit', name: 'Energy Limit', icon: BatteryCharging, effect: '+250 max energy', rate: PROFIT_ENERGY_PER_LEVEL },
  { key: 'recharge', name: 'Recharge Speed', icon: Timer, effect: '+1 energy/s', rate: PROFIT_RECHARGE_PER_LEVEL },
]

export function HamsterBattle({ me, season }: HamsterBattleProps) {
  const { toast } = useToast()
  const [hs, setHs] = useState<HamsterState>(() => defaultHamsterState())
  const [floats, setFloats] = useState<Float[]>([])
  const [squish, setSquish] = useState(false)
  const [tired, setTired] = useState(false)
  const hsRef = useRef<HamsterState>(hs)
  const zoneRef = useRef<HTMLDivElement | null>(null)
  const floatId = useRef(0)
  const squishTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tiredTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Hydrate from localStorage + start the 1s profit/energy tick.
  useEffect(() => {
    const s = readHamsterState()
    hsRef.current = s
    setHs(s)
    const t = setInterval(() => {
      const cur = hsRef.current
      if (!cur) return
      const { state } = accrue(cur, Date.now())
      hsRef.current = state
      setHs(state)
      writeHamsterState(state)
    }, 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => () => {
    if (squishTimer.current) clearTimeout(squishTimer.current)
    if (tiredTimer.current) clearTimeout(tiredTimer.current)
  }, [])

  const commit = (next: HamsterState) => {
    hsRef.current = next
    setHs(next)
    writeHamsterState(next)
  }

  // THE tap - pointerdown so fast tapping never drops clicks.
  const handleTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const cur = hsRef.current
    const rect = zoneRef.current?.getBoundingClientRect()
    if (!cur || !rect) return
    if (cur.energy < TAP_ENERGY_COST) {
      setTired(true)
      if (tiredTimer.current) clearTimeout(tiredTimer.current)
      tiredTimer.current = setTimeout(() => setTired(false), 1200)
      return
    }
    const n = coinsPerTap(cur)
    commit({ ...cur, coins: cur.coins + n, energy: cur.energy - TAP_ENERGY_COST })
    const id = ++floatId.current
    setFloats((f) => [...f.slice(-8), { id, x: e.clientX - rect.left, y: e.clientY - rect.top, n }])
    setTimeout(() => setFloats((f) => f.filter((it) => it.id !== id)), 900)
    setSquish(true)
    if (squishTimer.current) clearTimeout(squishTimer.current)
    squishTimer.current = setTimeout(() => setSquish(false), 130)
  }

  const buyBoost = (key: BoosterKey) => {
    const cur = hsRef.current
    if (!cur) return
    const cost = boosterCost(key, cur)
    if (cur.coins < cost) {
      toast({ title: 'Not enough Battle Coins', description: `${formatCoins(cost)} coins needed - keep tapping or wait for the profit tick.` })
      return
    }
    const next = { ...cur, coins: cur.coins - cost, [key]: cur[key] + 1 }
    commit(next)
    const b = BOOSTERS.find((x) => x.key === key)
    toast({ title: `${b?.name} upgraded to LVL ${cur[key] + 1}`, description: `${b?.effect} · +${b?.rate} profit/hr` })
  }

  const claimAirdrop = () => {
    const cur = hsRef.current
    if (!cur) return
    if (cur.claimedSeason === season) return
    if (airdropPctOf(me?.weeklyXp ?? 0) < 100) return
    commit({ ...cur, coins: cur.coins + AIRDROP_REWARD, claimedSeason: season })
    toast({ title: `Airdrop claimed - +${AIRDROP_REWARD.toLocaleString('en-US')} coins!`, description: 'Next chest opens when the new season starts.' })
  }

  const perTap = coinsPerTap(hs)
  const cap = maxEnergy(hs)
  const energy = Math.max(0, Math.min(Math.floor(hs.energy), cap))
  const regen = energyRegenPerSec(hs)
  const profit = profitPerHour(hs)
  const lvl = me?.level ?? 1
  const { league, next: nextLeague, into, need, pct: leaguePct } = leagueOf(lvl)
  const airdropPct = airdropPctOf(me?.weeklyXp ?? 0)
  const airdropClaimed = hs.claimedSeason === season
  const airdropReady = airdropPct >= 100 && !airdropClaimed

  return (
    <div
      data-testid="hamster-battle"
      className="rounded-xl border border-[#2a3258] bg-gradient-to-b from-[#2b1a5e] via-[#141936] to-[#0f1329] text-slate-100 p-4 space-y-3 shadow-lg overflow-hidden"
    >
      {/* header: balance + league + profit */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border border-amber-300/60 shrink-0 shadow-md shadow-amber-500/30">
            <Coins className="w-5 h-5 text-amber-900" />
          </span>
          <div className="min-w-0">
            <p className="text-xl font-black leading-tight text-white" data-testid="hamster-coins">{formatCoins(hs.coins)}</p>
            <p className="text-[9px] font-black tracking-widest text-amber-300/80 leading-tight">BATTLE COINS</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <span data-testid="hamster-league" className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${league.chipClass}`}>
            <Crown className="w-3 h-3" /> {league.name.toUpperCase()}
          </span>
          <span data-testid="hamster-profit" title="Passive income from your booster levels" className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-black text-emerald-300">
            +{formatCoins(profit)}/hr
          </span>
        </div>
      </div>

      {/* league progress */}
      <p className="text-[10px] font-bold text-slate-400" data-testid="hamster-league-line">
        {league.name} League · LVL {lvl}
        {nextLeague ? ` · ${into}/${need} levels to ${nextLeague.name}` : ' · top league'}
      </p>

      {/* ================= TAP ZONE ================= */}
      <div
        ref={zoneRef}
        onPointerDown={handleTap}
        data-testid="hamster-tap-zone"
        className="relative select-none touch-none rounded-xl border border-indigo-400/20 bg-[radial-gradient(circle_at_50%_38%,rgba(124,58,237,0.35),rgba(15,19,41,0.9)_68%)] h-60 sm:h-72 flex flex-col items-center justify-center cursor-pointer active:cursor-grabbing overflow-hidden"
      >
        {/* tap hint chips */}
        <span data-testid="hamster-per-tap" className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/30 border border-amber-400/30 px-2 py-0.5 text-[10px] font-black text-amber-300">
          <Coins className="w-3 h-3" /> +{perTap} per tap
        </span>
        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/30 border border-cyan-400/30 px-2 py-0.5 text-[10px] font-black text-cyan-300">
          <Sparkles className="w-3 h-3" /> TAP TAP TAP
        </span>
        {/* the hustler */}
        <div
          className={`pointer-events-none transition-transform duration-100 ${squish ? 'scale-[0.88]' : 'scale-100'} hamster-bob`}
          data-testid="hamster-mascot"
        >
          <svg viewBox="0 0 200 200" className="w-44 h-44 sm:w-56 sm:h-56 drop-shadow-[0_14px_36px_rgba(251,191,36,0.35)]">
            {/* ears */}
            <circle cx="60" cy="50" r="20" fill="#e8912d" />
            <circle cx="140" cy="50" r="20" fill="#e8912d" />
            <circle cx="60" cy="52" r="11" fill="#ffc9a3" />
            <circle cx="140" cy="52" r="11" fill="#ffc9a3" />
            {/* body / head */}
            <ellipse cx="100" cy="112" rx="72" ry="66" fill="#f5a623" />
            <ellipse cx="100" cy="124" rx="52" ry="44" fill="#ffe3b8" />
            {/* eyes */}
            <circle cx="76" cy="96" r="8.5" fill="#3b2412" />
            <circle cx="124" cy="96" r="8.5" fill="#3b2412" />
            <circle cx="79" cy="93" r="2.8" fill="#ffffff" />
            <circle cx="127" cy="93" r="2.8" fill="#ffffff" />
            {/* cheeks */}
            <circle cx="54" cy="116" r="9" fill="#f97316" opacity="0.5" />
            <circle cx="146" cy="116" r="9" fill="#f97316" opacity="0.5" />
            {/* nose + mouth */}
            <ellipse cx="100" cy="112" rx="5" ry="3.6" fill="#7c2d12" />
            <path d="M100 116 Q94 124 88 120 M100 116 Q106 124 112 120" stroke="#7c2d12" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <rect x="95.5" y="119" width="9" height="9" rx="2" fill="#ffffff" stroke="#7c2d12" strokeWidth="1.2" />
            {/* whiskers */}
            <path d="M44 106 L68 109 M44 118 L68 116 M156 106 L132 109 M156 118 L132 116" stroke="#a16207" strokeWidth="1.8" strokeLinecap="round" />
            {/* paws */}
            <ellipse cx="72" cy="170" rx="14" ry="10" fill="#e8912d" />
            <ellipse cx="128" cy="170" rx="14" ry="10" fill="#e8912d" />
            {/* the battle coin it holds */}
            <circle cx="100" cy="174" r="17" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
            <polygon points="100,164 102.8,170.2 109.4,170.8 104.6,175.4 106,182.2 100,178.8 94,182.2 95.4,175.4 90.6,170.8 97.2,170.2" fill="#fde68a" />
          </svg>
        </div>
        {/* floating +N coins */}
        {floats.map((f) => (
          <span
            key={f.id}
            data-testid="hamster-float"
            className="pointer-events-none absolute z-10 text-lg font-black text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)] hamster-float"
            style={{ left: f.x, top: f.y }}
          >
            +{f.n}
          </span>
        ))}
        {/* out of energy */}
        {tired && (
          <span data-testid="hamster-tired" className="absolute inset-x-0 bottom-6 text-center text-xs font-black text-red-300 bg-black/40 rounded-full py-1 mx-3">
            Out of energy - recharging at +{regen}/s…
          </span>
        )}
        {/* the tap-er identity */}
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 max-w-[60%]">
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0 border border-white/20 ${AVATAR_COLORS[me?.avatarColor || ''] || 'bg-emerald-600'} overflow-hidden`}>
            {me?.profilePicture
              ? <img loading="lazy" decoding="async" src={avatarSrc(me.profilePicture)} alt="" className="w-full h-full object-cover" />
              : (me?.name || 'G').charAt(0).toUpperCase()}
          </span>
          <span className="text-[9px] font-bold text-slate-300 truncate">{me?.name || 'Guest hustler'}</span>
        </span>
        <span className="absolute bottom-2 right-2 text-[9px] font-black tracking-widest text-slate-500">HUSTLE ARENA</span>
      </div>

      {/* ================= ENERGY BAR ================= */}
      <div className="space-y-1" data-testid="hamster-energy-wrap">
        <div className="flex items-center justify-between text-[11px] font-black">
          <span className="inline-flex items-center gap-1 text-amber-300" data-testid="hamster-energy">
            <Zap className="w-3.5 h-3.5" /> {energy} / {cap}
          </span>
          <span className="text-slate-400">+{regen}/s recharge</span>
        </div>
        <div className="h-2.5 rounded-full bg-black/40 overflow-hidden border border-indigo-400/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 transition-all duration-300"
            style={{ width: `${Math.max(2, Math.round((energy / cap) * 100))}%` }}
          />
        </div>
      </div>

      {/* ================= BOOSTERS ================= */}
      <div className="grid grid-cols-3 gap-2" data-testid="hamster-boosters">
        {BOOSTERS.map((b) => {
          const Icon = b.icon
          const lvlNow = hs[b.key]
          const cost = boosterCost(b.key, hs)
          const afford = hs.coins >= cost
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => buyBoost(b.key)}
              data-testid={`hamster-boost-${b.key}`}
              className={
                'rounded-lg border p-2 text-center space-y-1 transition-colors ' +
                (afford
                  ? 'border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20'
                  : 'border-[#2a3258] bg-black/20 opacity-70')
              }
            >
              <Icon className={`w-4 h-4 mx-auto ${afford ? 'text-emerald-300' : 'text-slate-400'}`} />
              <p className="text-[10px] font-black text-white leading-tight">{b.name}</p>
              <p className="text-[9px] font-bold text-cyan-300 leading-tight">LVL {lvlNow} · {b.effect}</p>
              <p className={`text-[9px] font-black leading-tight ${afford ? 'text-amber-300' : 'text-slate-500'}`}>
                {formatCoins(cost)} coins
              </p>
            </button>
          )
        })}
      </div>

      {/* ================= SEASON AIRDROP ================= */}
      <div className="rounded-lg border border-amber-400/30 bg-amber-400/5 p-2.5 space-y-1.5" data-testid="hamster-airdrop">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="inline-flex items-center gap-1 text-[10px] font-black tracking-widest text-amber-300">
            <Sparkles className="w-3 h-3" /> SEASON {season} AIRDROP
          </p>
          {airdropClaimed ? (
            <span data-testid="hamster-airdrop-claimed" className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2 py-0.5 text-[9px] font-black text-emerald-300">
              CLAIMED · NEXT CHEST NEXT SEASON
            </span>
          ) : (
            <span className="text-[9px] font-bold text-slate-400">
              {me ? `${Math.max(0, Math.min(AIRDROP_TARGET, me.weeklyXp))} / ${AIRDROP_TARGET} weekly XP` : 'Register to fill the chest'}
            </span>
          )}
        </div>
        <div className="h-2 rounded-full bg-black/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500"
            style={{ width: `${Math.max(2, airdropPct)}%` }}
          />
        </div>
        <button
          type="button"
          onClick={claimAirdrop}
          disabled={!airdropReady}
          data-testid="hamster-claim"
          className={
            'w-full h-8 rounded-lg text-xs font-black transition-colors ' +
            (airdropReady
              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 hover:brightness-110'
              : 'bg-black/30 border border-amber-400/20 text-slate-500')
          }
        >
          {airdropClaimed
            ? 'Airdrop claimed this season'
            : airdropReady
              ? `CLAIM ${AIRDROP_REWARD.toLocaleString('en-US')} COINS`
              : `Fill the chest with ${AIRDROP_TARGET} weekly XP to claim +${AIRDROP_REWARD.toLocaleString('en-US')}`}
        </button>
        <p className="text-[9px] text-slate-500 leading-snug">
          Real hustle fills the chest: prices you post and Helpful votes you collect this week. The tap game pays Battle Coins - the weekly battle pays XP.
        </p>
      </div>
    </div>
  )
}
