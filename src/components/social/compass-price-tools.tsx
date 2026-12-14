'use client'

/**
 * Bomay Compass - the proforma behind the brand.
 *
 * v249 - AI-ONLY (user: "remove this" + screenshot of the bare "YOUR
 * SHOPPING LIST" editor: the visiting date pickers, the add-item box and
 * the Find / Compare / Plan tab bar). All of that bare tool UI is GONE.
 * The proforma is now ONLY the AI conversation (v246-v248): four questions
 * - WHERE / WHAT / WHEN / BUDGET - each answered from a LIST of real
 * answers or typed freehand. When the conversation completes, the answers
 * turn into one RESULTS card: the four answers themselves (each with an
 * Edit button that re-opens exactly that question) followed by the real
 * numbers the old tabs used to show - list totals, the month trend, the
 * safe amount, the budget locator and the other places worth checking.
 * No list editor, no date pickers, no tabs anywhere.
 *
 * v250 - MORE THAN ONE LOCATION + THE POSTERS (user: "show the posters
 * on the proforma too ... make the location to take more than one
 * location"): the WHERE step now takes SEVERAL places - the community
 * chips toggle and the typed input ADDS one place at a time ("Add place
 * too"). The first chosen place stays the PRIMARY stop (the headline
 * stats, the trend and the safe line stay priced there); every other
 * chosen place gets its own compared row ("Your N locations, compared").
 * And the results card now shows the POSTERS: the real posts behind
 * these numbers, each with the poster's name, avatar initials, place
 * and helpful votes - your own chosen stops first.
 *
 * Everything is still priced from the REAL price posts on Bomay (the
 * public /api/local-prices feed - the same posts the Local tab shows; no
 * synthetic numbers anywhere):
 *
 *   - a post's price = recommendedPrice when set, else the midpoint of its
 *     priceMin..priceMax range
 *   - locations group by "city, country"; currencies never mix - the tools
 *     run on the dominant currency the community posts
 *   - a typed place the community has posted snaps onto its canonical key
 *     so its real stats light up; anything else is kept as typed and stays
 *     honest (no prices there -> an honest line, never invented numbers)
 *   - sparse data renders honestly (n=1 rows render; missing item/place
 *     combos say "no prices posted yet", never invented)
 *
 * v263 - SUBSCRIPTION + DAILY FREE QUOTA (user: "make the proforma
 * subscription based like monthly and have 3 free question every day"):
 * one completed proforma run costs ONE question. Everyone gets 3 free
 * questions every day (UTC midnight reset, enforced server-side by
 * /api/proforma/ask - the client can never grant itself an extra one);
 * the monthly Pro subscription ($4.99, simulated demo checkout in this
 * build) removes the cap while its 30-day period is active and can be
 * cancelled any time from the panel. Guests browse the conversation but
 * are asked to sign in when they complete it. Editing answers inside the
 * same sitting never re-charges (one consume per mounted session) - the
 * server still caps the day across reloads. A mailer outage or a quota
 * route failure fails OPEN: the tool keeps working, never traps a list.
 *
 * Design follows the compass/ prototype (repo root) adapted to the app
 * theme: theme tokens only (dark + light safe), wrapping chips and a
 * horizontally scrollable layout on phones.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRightLeft, CalendarDays, Check, Compass, CreditCard, Crown, FileText, FlaskConical,
  Lightbulb, ListChecks, Loader2, Lock, MapPin, Minus, Pencil, Plus, Sparkles, ThumbsUp,
  TrendingDown, TrendingUp, Users, Wallet, X,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
// v264 research-task bounties ride the same currency whitelist the bounty
// board uses (the proforma's own currency when it is on the list).
import { BOUNTY_CURRENCIES } from '@/lib/bounty-money'

// v263 - the exact shape GET /api/proforma/quota returns.
interface ProformaQuota {
  signedIn: boolean
  plan: 'FREE' | 'PRO'
  pro: boolean
  used: number
  limit: number | null
  remaining: number | null
  unlimited: boolean
  periodEnd: string | null
  priceLabel: string
  resetDay: string
}

interface ToolAuthor {
  name: string
  localPostCount?: number | null
}

interface ToolPost {
  id: string
  productName: string
  priceMin: number
  priceMax: number
  recommendedPrice?: number | null
  currency: string
  city?: string | null
  country: string
  createdAt: string
  helpfulCount?: number | null
  author: ToolAuthor
}

interface ItemStats {
  lo: number
  hi: number
  av: number
  n: number
}

interface PlaceGroup {
  key: string
  short: string
  count: number
}

const LIST_CHIP_LIMIT = 8 // suggested-item choices (most-posted products)
const MAX_CUSTOM_ITEMS = 12 // typed items cap - keeps the results walkable
const BUDGET_ROWS = 6 // budget-locator place rows before the cut
const SAFE_ROUND_TO = 50 // safe budget rounds UP to a walkable number
const POSTER_ROWS = 6 // v250 poster rows shown behind the numbers
const MAX_PLACES = 6 // v250 chosen locations cap - keeps the recap walkable
const COMPARE_ROWS = 4 // v264 comparison rows per item card before the "+ n more" line
const MAX_RESEARCH_CARDS = 2 // v264 research-task bounty cards shown at once

// Quantities are not part of the AI conversation - every item counts as 1.
// (The totals math still takes a quantities map; this keeps it honest.)
const NO_QTY: Record<string, number> = {}

// v246 answer LIST for the AI "When are you visiting?" question - every
// chip turns into a real from/to date pair out of today (isoDay below).
const ASK_WHEN: { label: string; fromDays: number; toDays: number }[] = [
  { label: 'Today', fromDays: 0, toDays: 0 },
  { label: 'This week', fromDays: 0, toDays: 6 },
  { label: 'Next week', fromDays: 7, toDays: 13 },
  { label: 'This month', fromDays: 0, toDays: 29 },
]

function money(n: number, cur: string): string {
  return `${Math.round(n).toLocaleString('en-US')} ${cur}`
}

function shortOf(placeKey: string): string {
  return placeKey.split(',')[0]
}

// v250: avatar initials for a poster name (falls back to ?).
function initialsOf(name: string): string {
  const ini = (name || '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return ini || '?'
}

// Local yyyy-mm-dd of a Date - native date inputs speak THIS zone, not UTC.
function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "Sep 28" out of a yyyy-mm-dd string; '' when it is not a complete date.
function prettyDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return ''
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

// Inclusive day count of a from..to span; 0 when an end is missing or invalid.
function spanDays(fromIso: string, toIso: string): number {
  if (!fromIso || !toIso) return 0
  const a = new Date(`${fromIso}T00:00:00`)
  const b = new Date(`${toIso}T00:00:00`)
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1)
}

// v284 CHAT ZONE ("make the proforma like chat zone like ai"): the builder
// and the results render as a ChatGPT-style conversation. The agent speaks
// on the LEFT with the compass avatar; the shopper's answers echo back on
// the RIGHT in the brand-blue bubble. Every chip row, input, card and
// testid from the v264 one-screen builder survives - only the presentation
// changed, so the conversation reads like a chat and still behaves exactly
// like the builder it replaced.
function AgentBubble({ children, testid }: { children: ReactNode; testid?: string }) {
  return (
    <div className="flex items-start gap-2" data-testid={testid}>
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground shrink-0 shadow-sm mt-0.5">
        <Sparkles className="w-3.5 h-3.5" />
      </span>
      <div className="min-w-0 max-w-[calc(100%-2.5rem)] rounded-2xl rounded-tl-sm border border-border bg-card px-3 py-2.5 shadow-sm">
        {children}
      </div>
    </div>
  )
}

function UserBubble({ children, testid }: { children: ReactNode; testid?: string }) {
  return (
    <div className="flex justify-end" data-testid={testid}>
      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm">
        {children}
      </div>
    </div>
  )
}

export function CompassPriceTools() {
  const [posts, setPosts] = useState<ToolPost[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [currency, setCurrency] = useState('')
  const [visitFrom, setVisitFrom] = useState('')
  const [visitTo, setVisitTo] = useState('')
  const [onItems, setOnItems] = useState<Record<string, boolean>>({})
  const [customItems, setCustomItems] = useState<string[]>([])
  // v250 (user: "make the location to take more than one location"): the
  // shopping proforma takes SEVERAL places - the WHERE chips toggle and
  // the typed input adds one place at a time. The FIRST chosen place is
  // the primary stop (the headline stats and the safe line are priced
  // there); every other chosen place gets its own compared row.
  const [myPlaces, setMyPlaces] = useState<string[]>([])
  const myPlace = myPlaces[0] || ''
  const togglePlace = (key: string) =>
    setMyPlaces((prev) =>
      prev.some((p) => p.toLowerCase() === key.toLowerCase())
        ? prev.filter((p) => p.toLowerCase() !== key.toLowerCase())
        : prev.length >= MAX_PLACES
          ? prev
          : [...prev, key],
    )
  const choosePrimary = (key: string) =>
    setMyPlaces((prev) => [key, ...prev.filter((p) => p.toLowerCase() !== key.toLowerCase())])
  const [budget, setBudget] = useState('')
  // v284 CHAT ZONE builder: the four chip sections became agent chat bubbles
  // (WHAT / WHERE / WHEN / BUDGET) in one scrolling thread. Every panel is
  // always visible inside its bubble - a chat never hides the quick replies -
  // so the mockup-era fold/unfold states are gone. askDone = the results
  // bubble; the same charging moment v263 defined still ends the build.
  const [askDone, setAskDone] = useState(false)
  // The thread scrolls to its newest message: answers, the comparison cards
  // and the results bubble all land in view (the chat-zone feel).
  const threadRef = useRef<HTMLDivElement | null>(null)
  const [askNewItem, setAskNewItem] = useState('')
  // v248 (user: "make input for location"): the typed place input, with the
  // same snap-to-known-place contract as the chips: a case-insensitive match
  // with a place the community has posted snaps onto that canonical key so
  // its real stats light up; anything else is kept as typed and honest.
  const [askPlace, setAskPlace] = useState('')
  // v264 QUANTITIES - the mockup's PROFORMA table has a Qty column. Every
  // item defaults to 1; the stepper feeds the same totals() the results
  // card always used, so low/likely/high and the budget check follow.
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({})
  const bumpQty = (name: string, d: number) =>
    setQtyMap((prev) => ({ ...prev, [name]: Math.min(999, Math.max(1, (prev[name] ?? 1) + d)) }))
  // v264 RESEARCH TASKS (the mockup's RESEARCH TASK card): a chosen item
  // with NO real price in scope opens a bounty - "Approve bounty" posts a
  // RESEARCH quest through the same /api/quests route the Link tab uses,
  // so price hunters see it on the bounty reel. Per-item form state.
  const [research, setResearch] = useState<Record<string, { open: boolean; contact: string; amount: string; busy: boolean; done: boolean; error: string | null }>>({})

  // ---- v263 subscription + daily free quota -------------------------------
  // Server is the source of truth (GET /api/proforma/quota, POST .../ask);
  // the client only renders what it is told. `gate` swaps the conversation
  // and the results card for one of the plan panels without destroying the
  // in-progress answers - "Back" returns to exactly where the user was.
  const [quota, setQuota] = useState<ProformaQuota | null>(null)
  const [gate, setGate] = useState<'none' | 'auth' | 'paywall' | 'checkout' | 'subscribed' | 'manage' | 'cancelled'>('none')
  const [subBusy, setSubBusy] = useState(false)
  const [subError, setSubError] = useState<string | null>(null)
  const [demoCard, setDemoCard] = useState({ number: '', exp: '', cvc: '' })
  // One successful consume per mounted session: editing answers and
  // re-finishing the SAME sitting never re-charges. A page reload starts a
  // new sitting and the server still caps the whole day.
  const countedRef = useRef(false)
  const completingRef = useRef(false)

  const loadQuota = async (): Promise<ProformaQuota | null> => {
    try {
      const r = await fetch('/api/proforma/quota', { cache: 'no-store' })
      if (!r.ok) return null
      const d = (await r.json()) as ProformaQuota
      setQuota(d)
      return d
    } catch {
      return null
    }
  }
  useEffect(() => {
    void loadQuota()
  }, [])

  // Is anything on the list? (community chips + typed items that are ON).
  const anyListed = Object.values(onItems).some(Boolean)

  // The single gate every charging completion runs through. Free day used
  // up -> 402 -> paywall (the conversation state is kept behind it). Guest
  // -> sign-in gate. Server/network errors fail OPEN - the tool never traps a
  // finished list because its own metering endpoint hiccupped.
  const completeProforma = async () => {
    if (completingRef.current) return
    completingRef.current = true
    try {
      // Nothing on the list = nothing was priced = free, no question asked.
      if (!anyListed) {
        finishCompletion()
        return
      }
      let q = quota ?? (await loadQuota())
      if (!q) {
        // Quota endpoint unreachable: fail open rather than trap the user.
        finishCompletion()
        return
      }
      if (!q.signedIn) {
        setGate('auth')
        return
      }
      if (q.pro || countedRef.current) {
        // Pro members are unlimited (the ask route still tracks their usage);
        // an already-charged sitting re-finishes free.
        if (q.pro && !countedRef.current) {
          try {
            const r = await fetch('/api/proforma/ask', { method: 'POST' })
            if (r.ok) {
              const d = await r.json()
              setQuota((prev) =>
                prev ? { ...prev, used: d.used ?? prev.used, unlimited: true, pro: true } : prev,
              )
            }
          } catch {
            /* tracking only - never block Pro on it */
          }
          countedRef.current = true
        }
        finishCompletion()
        return
      }
      try {
        const r = await fetch('/api/proforma/ask', { method: 'POST' })
        if (r.status === 402) {
          setGate('paywall')
          return
        }
        if (r.status === 401) {
          setQuota((prev) => (prev ? { ...prev, signedIn: false, pro: false } : prev))
          setGate('auth')
          return
        }
        if (r.ok) {
          const d = await r.json()
          countedRef.current = true
          setQuota((prev) =>
            prev
              ? {
                  ...prev,
                  used: d.used ?? prev.used + 1,
                  remaining: d.remaining ?? Math.max(0, (prev.limit || 3) - (prev.used + 1)),
                }
              : prev,
          )
          finishCompletion()
          return
        }
        // Any other status: fail open.
        finishCompletion()
      } catch {
        finishCompletion()
      }
    } finally {
      completingRef.current = false
    }
  }

  const finishCompletion = () => {
    setGate('none')
    setAskDone(true)
  }

  useEffect(() => {
    let alive = true
    // v251: small first - the tools panel models medians/ranges, which 24
    // fresh rows answer just as well as the old default 100-row burst.
    fetch('/api/local-prices?limit=24', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (alive) setPosts(Array.isArray(d.posts) ? (d.posts as ToolPost[]) : [])
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
    }
  }, [])

  // ---- aggregated model over the real posts -------------------------------
  const model = useMemo(() => {
    if (!posts) return null
    const now = Date.now()

    const priceOf = (p: ToolPost) =>
      p.recommendedPrice != null && p.recommendedPrice > 0
        ? p.recommendedPrice
        : Math.round((p.priceMin + p.priceMax) / 2)

    const placeOf = (p: ToolPost) =>
      [p.city?.trim(), p.country?.trim()].filter(Boolean).join(', ') || 'Unknown'

    // Currencies never mix - dominant first; the community's own numbers
    // always stay on screen and no exchange rate is ever invented.
    const curCount: Record<string, number> = {}
    posts.forEach((p) => {
      curCount[p.currency] = (curCount[p.currency] || 0) + 1
    })
    const currencies = Object.entries(curCount)
      .sort((a, b) => b[1] - a[1])
      .map(([c]) => c)
    const cur = currency && currencies.includes(currency) ? currency : currencies[0] || ''
    const inCur = cur ? posts.filter((p) => p.currency === cur) : []

    // Places, busiest first.
    const placePosts: Record<string, ToolPost[]> = {}
    inCur.forEach((p) => {
      const k = placeOf(p)
      ;(placePosts[k] ||= []).push(p)
    })
    const places: PlaceGroup[] = Object.entries(placePosts)
      .map(([key, ps]) => ({ key, short: shortOf(key), count: ps.length }))
      .sort((a, b) => b.count - a.count)

    // Products, most-posted first (trimmed exact names - distinct products
    // like "Coffee beans 500g" vs "Arabica coffee beans 1kg" stay separate).
    const itemPosts: Record<string, ToolPost[]> = {}
    inCur.forEach((p) => {
      const k = p.productName.trim()
      if (k) (itemPosts[k] ||= []).push(p)
    })
    const items = Object.entries(itemPosts)
      .map(([name, ps]) => ({ name, count: ps.length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, LIST_CHIP_LIMIT)
    // The FULL set of community product names in the currency - the capped
    // `items` above is a DISPLAY choice only. The typed-name snap and the
    // chosen-list totals must keep working for every product the community
    // has posted, even when the feed grows past the 8 chip slots.
    const itemNames = Object.keys(itemPosts)

    // Typical-price stats for one item at one place.
    const per = (item: string, place: string): ItemStats | null => {
      const ps = (itemPosts[item] || []).filter((p) => placeOf(p) === place)
      if (!ps.length) return null
      const prices = ps.map(priceOf)
      return {
        lo: Math.min(...prices),
        hi: Math.max(...prices),
        av: prices.reduce((a, b) => a + b, 0) / prices.length,
        n: prices.length,
      }
    }

    // Whole-list totals for one place (quantities included).
    const totals = (
      place: string,
      chosen: string[],
      quantities: Record<string, number>,
    ): ItemStats | null => {
      let lo = 0
      let hi = 0
      let av = 0
      let n = 0
      chosen.forEach((name) => {
        const s = per(name, place)
        if (!s) return
        const q = Math.max(0, quantities[name] ?? 1)
        lo += s.lo * q
        hi += s.hi * q
        av += s.av * q
        n += s.n
      })
      return n > 0 ? { lo, hi, av, n } : null
    }

    // Community endorsement: the sum of HELPFUL votes across the real posts
    // that stand behind one place's price for the chosen list. A place with
    // zero votes shows an honest 0 - never invented.
    const helpful = (place: string, chosen: string[]): number =>
      inCur
        .filter(
          (p) =>
            chosen.includes(p.productName.trim()) &&
            placeOf(p) === place &&
            p.helpfulCount,
        )
        .reduce((a, p) => a + (p.helpfulCount || 0), 0)

    // Month trend (last 30 days vs the 30 before) for a list at a place.
    const trendOf = (chosen: string[], place: string): number | null => {
      const mine = inCur.filter(
        (p) => chosen.includes(p.productName.trim()) && placeOf(p) === place,
      )
      const recent: number[] = []
      const prior: number[] = []
      mine.forEach((p) => {
        const age = now - new Date(p.createdAt).getTime()
        if (age <= 30 * 864e5) recent.push(priceOf(p))
        else if (age <= 60 * 864e5) prior.push(priceOf(p))
      })
      if (recent.length < 2 || prior.length < 2) return null
      const ra = recent.reduce((a, b) => a + b, 0) / recent.length
      const pa = prior.reduce((a, b) => a + b, 0) / prior.length
      if (pa <= 0) return null
      return Math.round(((ra - pa) / pa) * 100)
    }

    return {
      cur,
      currencies,
      places,
      items,
      itemNames,
      countOf: (item: string) => (itemPosts[item] || []).length,
      per,
      totals,
      helpful,
      trendOf,
      priceOf,
      placeOf,
      inCur,
    }
  }, [posts, currency])

  // The visit span defaults to today once mounted - client only, so SSR
  // never renders a date and hydration stays clean. (The AI WHEN step
  // overwrites it with a real from/to pair.)
  useEffect(() => {
    const t = isoDay(new Date())
    setVisitFrom(t)
    setVisitTo(t)
  }, [])

  // First data -> defaults: the dominant currency and the busiest place as
  // the shopping location. The LIST stays empty - everything on it is
  // answered in the conversation.
  useEffect(() => {
    if (!model) return
    if (!currency && model.currencies.length) setCurrency(model.currencies[0])
    setMyPlaces((prev) => (prev.length ? prev : model.places[0]?.key ? [model.places[0].key] : []))
  }, [model, currency])

  // Remove an item from the RESULTS recap (the x on a recap chip). Typed
  // items are dropped entirely; a snapped feed item is toggled back off.
  const toggleItem = (name: string) => {
    setOnItems((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const removeCustomItem = (name: string) => {
    setCustomItems((prev) => prev.filter((n) => n !== name))
    setOnItems((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const removeListedItem = (name: string) => {
    if (customItems.includes(name)) removeCustomItem(name)
    else toggleItem(name)
  }

  // ---- v246 AI-asking helpers ---------------------------------------------
  // v264 the builder adds items DIRECTLY to the priced list (the staging
  // list is gone): a typed name snaps onto its canonical community product
  // when one exists, otherwise it becomes a custom item - same caps, same
  // honesty as before.
  const addTypedItem = () => {
    const name = askNewItem.trim().replace(/\s+/g, ' ').slice(0, 60)
    if (!name || !model) return
    const feedMatch = model.itemNames.find((n) => n.toLowerCase() === name.toLowerCase())
    if (feedMatch) {
      setOnItems((prev) => ({ ...prev, [feedMatch]: true }))
    } else {
      setCustomItems((prev) =>
        prev.some((n) => n.toLowerCase() === name.toLowerCase()) || prev.length >= MAX_CUSTOM_ITEMS
          ? prev
          : [...prev, name],
      )
      setOnItems((prev) => ({ ...prev, [name]: true }))
    }
    setAskNewItem('')
  }

  // v248 typed location input - v250 it ADDS one place at a time so the
  // proforma can take several locations. Same snap contract as the chips: a
  // case-insensitive match with a place the community has posted snaps
  // onto that canonical key so its real stats light up; anything else is
  // kept as typed and the tools stay honest.
  const applyAskPlace = () => {
    const raw = askPlace.trim().replace(/\s+/g, ' ').slice(0, 80)
    if (!raw) return
    const known = model?.places.find((p) => p.key.toLowerCase() === raw.toLowerCase())
    const key = known ? known.key : raw
    setMyPlaces((prev) =>
      prev.some((p) => p.toLowerCase() === key.toLowerCase()) || prev.length >= MAX_PLACES
        ? prev
        : [...prev, key],
    )
    setAskPlace('')
  }

  // v263 - simulated monthly checkout (demo: no gateway keys wired in this
  // build). The server flips the plan for real: PRO + a 30-day period, and
  // the branded receipt goes out best-effort from the route's after() hook.
  const subscribePro = async () => {
    setSubBusy(true)
    setSubError(null)
    try {
      const r = await fetch('/api/proforma/subscribe', { method: 'POST' })
      if (r.status === 401) {
        setGate('auth')
        return
      }
      if (!r.ok) {
        setSubError('Could not start Pro right now - please try again.')
        return
      }
      const d = await r.json()
      countedRef.current = true
      setQuota((prev) =>
        prev
          ? { ...prev, plan: 'PRO', pro: true, unlimited: true, remaining: null, limit: null, periodEnd: d.periodEnd ?? prev.periodEnd }
          : prev,
      )
      setGate('subscribed')
    } catch {
      setSubError('Network hiccup - please try again.')
    } finally {
      setSubBusy(false)
    }
  }

  // Cancel = honest and immediate: back to FREE, today's used counter keeps
  // counting, the 3 daily questions return at the next UTC midnight.
  const cancelPro = async () => {
    setSubBusy(true)
    setSubError(null)
    try {
      const r = await fetch('/api/proforma/subscribe', { method: 'DELETE' })
      if (!r.ok) {
        setSubError('Could not cancel right now - please try again.')
        return
      }
      setQuota((prev) =>
        prev ? { ...prev, plan: 'FREE', pro: false, unlimited: false, remaining: Math.max(0, (prev.limit ?? 3) - prev.used), limit: 3 } : prev,
      )
      setGate('cancelled')
    } catch {
      setSubError('Network hiccup - please try again.')
    } finally {
      setSubBusy(false)
    }
  }

  // v249/v264: the Edit buttons on the results card re-open the BUILDER
  // (the old one-question-at-a-time conversation is gone). The results hide
  // while the builder runs, and finishing it again brings the refreshed
  // results straight back. Finishing never re-charges inside one sitting.
  const openBuilder = () => {
    setAskDone(false)
  }

  const chosenKey = model
    ? [
        ...model.itemNames.filter((n) => onItems[n]),
        ...customItems.filter((n) => onItems[n]),
      ].join('|')
    : ''
  const chosenNames = useMemo(
    () => (chosenKey ? chosenKey.split('|') : []),
    [chosenKey],
  )

  // ---- render-body derivations (cheap, over the already-filtered posts) ---
  const cur = model?.cur || ''
  const loading = !model
  const noPosts = !!model && model.inCur.length === 0
  const emptyList = chosenNames.length === 0
  const myShort = myPlace ? shortOf(myPlace) : 'your area'
  // v264 agent-activity number: how many REAL reports stand behind the
  // list at the main stop (the same rows the proforma table prices).
  const numReports =
    model && !emptyList && myPlace
      ? chosenNames.reduce((a, n) => a + (model.per(n, myPlace)?.n ?? 0), 0)
      : 0

  // List totals at my place (v264: QUANTITIES INCLUDED - the mockup's
  // Qty column feeds the same totals) + month trend + top mover tip.
  const myTotals = model && !emptyList ? model.totals(myPlace, chosenNames, qtyMap) : null
  const trend = model && !emptyList && myPlace ? model.trendOf(chosenNames, myPlace) : null
  let mover: { name: string; ch: number } | null = null
  if (model && !emptyList) {
    for (const name of chosenNames) {
      const ch = model.trendOf([name], myPlace)
      if (ch != null && (!mover || ch > mover.ch)) mover = { name, ch }
    }
  }
  const rangePct =
    myTotals && myTotals.hi > myTotals.lo
      ? Math.min(98, Math.max(2, ((myTotals.av - myTotals.lo) / (myTotals.hi - myTotals.lo)) * 100))
      : 50

  // Visiting span -> one phrase reused by the recap and the safe line:
  // "on Sep 28" for a single day, "from Sep 28 to Oct 3 (6 days)" for a
  // span, and nothing while the dates are unset.
  const vDays = spanDays(visitFrom, visitTo)
  const fromShort = prettyDate(visitFrom)
  const toShort = prettyDate(visitTo)
  const visitSpan =
    fromShort && toShort
      ? visitFrom === visitTo
        ? `on ${fromShort}`
        : `from ${fromShort} to ${toShort} (${vDays} day${vDays === 1 ? '' : 's'})`
      : ''

  // Budget: safe estimate = typical + half the gap to the worst case.
  const safe =
    myTotals
      ? Math.ceil((myTotals.av + (myTotals.hi - myTotals.av) / 2) / SAFE_ROUND_TO) * SAFE_ROUND_TO
      : null
  // Written by hand - tolerate "5,000"-style thousands separators.
  const budgetNum = parseFloat(budget.replace(/,/g, ''))
  const verdict =
    myTotals && safe != null && budgetNum > 0
      ? budgetNum >= safe
        ? `Your ${money(budgetNum, cur)} covers the safe estimate for ${myShort} with ${money(budgetNum - safe, cur)} to spare.`
        : budgetNum >= myTotals.av
          ? `Your ${money(budgetNum, cur)} covers the typical price in ${myShort} but may run short if you meet high prices. Add ${money(safe - budgetNum, cur)} to be safe.`
          : `Your ${money(budgetNum, cur)} is ${money(myTotals.av - budgetNum, cur)} below the typical total in ${myShort}. Cut quantities or add money.`
      : null
  const others =
    model && !emptyList && myTotals
      ? model.places
          .filter((p) => !myPlaces.some((mp) => mp.toLowerCase() === p.key.toLowerCase()))
          .map((p) => ({ ...p, total: model.totals(p.key, chosenNames, qtyMap)?.av ?? null }))
          .filter((o) => o.total != null)
          .sort((a, b) => (a.total as number) - (b.total as number))
          .slice(0, 3)
      : []

  // v250 YOUR LOCATIONS compared: every chosen place priced for the list,
  // so a multi-stop trip shows which of YOUR stops is cheapest. The
  // headline stats stay priced at the primary (first) stop.
  const myPlaceRows =
    model && myPlaces.length > 1
      ? myPlaces.map((key) => ({
          key,
          short: shortOf(key),
          t: model.totals(key, chosenNames, qtyMap),
        }))
      : []
  const pricedMine = myPlaceRows.filter((r) => r.t != null)
  const cheapestMineKey =
    pricedMine.length > 1
      ? pricedMine.reduce((a, b) => (b.t!.av < a.t!.av ? b : a)).key
      : null

  // v250 THE POSTERS: the real posts behind the numbers - each with its
  // poster (name + avatar initials + how many local posts they have).
  // The user's own chosen stops come first, then most-endorsed, then
  // newest. Honest scope: only posts that price an item on the list, in
  // the proforma's currency - no invented rows.
  const posterPosts =
    model && !emptyList
      ? model.inCur
          .filter((p) => chosenNames.includes(p.productName.trim()))
          .map((p) => ({
            post: p,
            place: model.placeOf(p),
            mine: myPlaces.some((mp) => mp.toLowerCase() === model.placeOf(p).toLowerCase()),
          }))
          .sort(
            (a, b) =>
              Number(b.mine) - Number(a.mine) ||
              (b.post.helpfulCount || 0) - (a.post.helpfulCount || 0) ||
              new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime(),
          )
          .slice(0, POSTER_ROWS)
      : []

  // Budget locator: once a budget is written, locate WHERE the best
  // price for this list is - every place the community has posted, cheapest
  // typical total first - and which of them fit INSIDE the typed budget.
  // Nothing is invented: places without real prices for the list are
  // skipped, and when nothing fits the cheapest real total is shown with
  // the honest gap instead.
  const budgetPlaces =
    model && !emptyList && budgetNum > 0
      ? model.places
          .map((p) => ({
            key: p.key,
            short: p.short,
            total: model.totals(p.key, chosenNames, qtyMap)?.av ?? null,
            nPosts: model.totals(p.key, chosenNames, qtyMap)?.n ?? 0,
            likes: model.helpful(p.key, chosenNames),
            // How many of the list items this place actually prices - a
            // sparse row that covers only part of the list says so.
            covered: chosenNames.filter((n) => model.per(n, p.key)).length,
          }))
          .filter(
            (p): p is {
              key: string
              short: string
              total: number
              nPosts: number
              likes: number
              covered: number
            } => p.total != null,
          )
          // Full-list places lead: a total that prices EVERY item on the
          // list is the only one that can honestly match the budget for all
          // the items - so those rows rank first. Partial rows follow: most
          // coverage first, then cheapest, then most liked.
          .sort(
            (a, b) =>
              b.covered - a.covered || a.total - b.total || b.likes - a.likes,
          )
          .slice(0, BUDGET_ROWS)
      : []
  const budgetMaxLikes = budgetPlaces.reduce((m, p) => Math.max(m, p.likes), 0)
  // The budget MATCH is only claimed by a place that prices the WHOLE list -
  // a partial row cannot honestly "fit the budget" for all the items.
  // bestFullAny = cheapest full-list total (even when over budget);
  // budgetClosest = the most-covering row when nobody prices everything yet.
  const budgetBest =
    budgetNum > 0
      ? budgetPlaces.find(
          (p) => p.covered === chosenNames.length && p.total <= budgetNum,
        ) ?? null
      : null
  const bestFullAny =
    budgetNum > 0
      ? budgetPlaces.find((p) => p.covered === chosenNames.length) ?? null
      : null
  const budgetClosest = budgetPlaces[0] ?? null
  const givenFits = myTotals && budgetNum > 0 ? myTotals.av <= budgetNum : null

  // v264 the mockup's COMPARISON + "Total, cheapest place": for every item
  // on the list, the REAL posts that price it - cheapest first - scoped to
  // the chosen places when any are chosen (otherwise the whole currency
  // feed). The first row wears the Lowest badge; a midpoint-derived price
  // says est. honestly. The total sums each item's cheapest source.
  const compareScope = useMemo(() => {
    if (!model || emptyList) return null
    const scope = myPlaces.length
      ? model.inCur.filter((p) =>
          myPlaces.some((mp) => mp.toLowerCase() === model.placeOf(p).toLowerCase()),
        )
      : model.inCur
    const cards = chosenNames.map((name) => {
      const ps = scope
        .filter((p) => p.productName.trim() === name)
        .map((p) => ({
          post: p,
          price: model.priceOf(p),
          est: !(p.recommendedPrice != null && p.recommendedPrice > 0),
          date: prettyDate(String(p.createdAt).slice(0, 10)),
          place: shortOf(model.placeOf(p)),
        }))
        .sort((a, b) => a.price - b.price)
      return {
        name,
        rows: ps.slice(0, COMPARE_ROWS),
        more: Math.max(0, ps.length - COMPARE_ROWS),
        min: ps.length ? ps[0].price : null,
      }
    })
    const priced = cards.filter((c) => c.min != null)
    return {
      cards,
      pricedCount: priced.length,
      total: priced.length ? priced.reduce((a, c) => a + (c.min as number), 0) : null,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, chosenKey, myPlaces.join('|')])

  // v264 RESEARCH TASKS: items with NO real price anywhere in scope. Up to
  // two cards render (the rest stay honest rows) - approving one posts a
  // RESEARCH bounty through /api/quests exactly like the Link tab does.
  const researchItems = (compareScope?.cards ?? []).filter((c) => c.min == null).slice(0, MAX_RESEARCH_CARDS)
  const researchOf = (name: string) =>
    research[name] ?? { open: false, contact: '', amount: '200', busy: false, done: false, error: null as string | null }
  const patchResearch = (
    name: string,
    patch: Partial<{ open: boolean; contact: string; amount: string; busy: boolean; done: boolean; error: string | null }>,
  ) => setResearch((prev) => ({ ...prev, [name]: { ...researchOf(name), ...patch } }))
  // The bounty rides the proforma's own currency when the platform list
  // knows it, else the local default (ETB) - no invented exchange rates.
  const researchCur = (BOUNTY_CURRENCIES as readonly string[]).includes(cur) ? cur : 'ETB'

  const approveResearchBounty = async (name: string) => {
    const st = researchOf(name)
    const contact = st.contact.trim().slice(0, 200)
    if (!contact) {
      patchResearch(name, { error: 'A contact is required so price hunters can reach you.' })
      return
    }
    const amount = Math.max(0, parseFloat(st.amount.replace(/,/g, '')) || 0)
    patchResearch(name, { busy: true, error: null })
    try {
      const r = await fetch('/api/quests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${name} price research in ${myShort}`.slice(0, 200),
          details: `Research task opened from a proforma: capture the shelf price of ${name} in ${myShort} - shop name, photo, GPS and a receipt if possible. The reward is paid after review.`,
          location: myShort.slice(0, 120),
          bountyUsd: amount,
          bountyCurrency: researchCur,
          askTypes: 'RESEARCH',
          contact,
        }),
      })
      if (r.ok) {
        patchResearch(name, { done: true, busy: false, open: false })
        return
      }
      const d = await r.json().catch(() => ({}))
      patchResearch(name, {
        busy: false,
        error: typeof (d as { error?: string })?.error === 'string' ? (d as { error: string }).error : 'Could not post the bounty right now.',
      })
    } catch {
      patchResearch(name, { busy: false, error: 'Network hiccup - please try again.' })
    }
  }

  // v284 chat-zone auto-scroll: every answer, the live comparison and the
  // completed results keep the newest message at the bottom edge of the
  // thread (the builder thread carries the ref; the results view starts
  // from the top so the recap is the first thing read).
  const scrollThread = () => {
    const el = threadRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }
  useEffect(scrollThread, [chosenNames.length, myPlaces.length, visitFrom, visitTo, budget, askDone])

  const chipBase =
    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer'
  const chipOff = 'bg-transparent text-muted-foreground border-border hover:text-foreground hover:border-primary/40'
  const chipOn = 'bg-primary text-primary-foreground border-primary font-semibold'

  return (
    <Card className="p-4 sm:p-5 shadow-sm" data-testid="compass-tools">
      {/* Header - v263 the plan rides here: a FREE counter, a Pro chip
          (tap to manage) or a guest sign-in chip, wrapping under the title
          on narrow phones instead of squeezing it. */}
      <div className="flex flex-wrap items-start gap-3">
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 shrink-0">
          <Compass className="w-4 h-4 text-primary" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-foreground" data-testid="proforma-title">
            Bomay<span className="text-primary"> Proforma</span> <span className="text-muted-foreground font-semibold">AI agent</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Chat with me - answer the bubbles and I price your list from real community posts. One
            finished proforma = one question: 3 free every day, unlimited with Pro.
          </p>
        </div>
        {quota && !quota.signedIn && (
          <button
            type="button"
            data-testid="proforma-guest-chip"
            onClick={() => setGate('auth')}
            className="w-full sm:w-auto justify-center shrink-0 inline-flex items-center gap-1.5 rounded-full border border-border bg-accent px-3 py-1.5 text-[11px] font-semibold text-foreground hover:border-primary/40 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-primary" />
            3 free questions a day
          </button>
        )}
        {quota?.signedIn && !quota.pro && (
          <span
            data-testid="proforma-quota-chip"
            title="One finished proforma = one question. Resets at midnight UTC."
            className="w-full sm:w-auto justify-center shrink-0 inline-flex items-center gap-1.5 rounded-full border border-border bg-accent px-3 py-1.5 text-[11px] font-semibold text-foreground"
          >
            <Sparkles className="w-3 h-3 text-primary" />
            {quota.remaining ?? 0} of {quota.limit ?? 3} free questions left today
          </span>
        )}
        {quota?.pro && (
          <button
            type="button"
            data-testid="proforma-pro-chip"
            onClick={() => setGate('manage')}
            title="Pro is active - tap to manage your subscription"
            className="w-full sm:w-auto justify-center shrink-0 inline-flex items-center gap-1.5 rounded-full border border-blue-500/50 bg-blue-500/10 px-3 py-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-400 hover:border-blue-500 cursor-pointer"
          >
            <Crown className="w-3 h-3" />
            Pro · unlimited
          </button>
        )}
      </div>

      {loading && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" data-testid="compass-loading">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading real prices from the community…
        </p>
      )}

      {failed && (
        <p className="mt-4 text-sm text-muted-foreground" data-testid="compass-error">
          Couldn&apos;t load the community price posts. Please try again later.
        </p>
      )}

      {noPosts && (
        <p className="mt-4 text-sm text-muted-foreground">
          No price posts in {cur || 'any currency'} yet - post a price and the Compass tools wake up.
        </p>
      )}

      {/* v263 plan panels - each gate swaps in here and the conversation /
          results stay mounted behind it untouched, so "Back" returns to
          exactly where the user was. Mobile-first: single column, big tap
          targets, the actions stack on phones and row up from sm. */}
      {model && !noPosts && gate !== 'none' && (
        <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5 space-y-3" data-testid="proforma-gate">
          {gate === 'auth' && (
            <div className="space-y-2.5" data-testid="proforma-auth-gate">
              <p className="text-sm font-bold text-foreground">Sign in to ask</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The proforma prices your list from real community posts - one finished proforma is
                one question, and every account gets <b className="text-foreground">3 free questions every day</b>.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <button
                  type="button"
                  data-testid="proforma-auth-signin"
                  onClick={() => window.dispatchEvent(new CustomEvent('circub:auth-expired', { detail: { reason: 'Sign in to use your free proforma questions' } }))}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Sign in - it&apos;s free
                </button>
                <button
                  type="button"
                  data-testid="proforma-auth-back"
                  onClick={() => setGate('none')}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Back to the proforma
                </button>
              </div>
            </div>
          )}

          {gate === 'paywall' && (
            <div className="space-y-2.5" data-testid="proforma-paywall">
              <p className="text-sm font-bold text-foreground">You&apos;ve used all 3 free questions today</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your next 3 come back at midnight UTC ({quota?.resetDay || 'tomorrow'}). Or go Pro
                now and keep asking - one finished proforma per question, unlimited.
              </p>
              <div className="rounded-lg border border-blue-500/40 bg-card p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-blue-600 shrink-0" />
                  <p className="text-sm font-bold text-foreground">
                    Bomay Pro - {quota?.priceLabel || '$4.99'}<span className="font-medium text-muted-foreground">/month</span>
                  </p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Unlimited proforma questions, every day. Cancel any time from this panel - no
                  questions asked.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <button
                  type="button"
                  data-testid="proforma-paywall-subscribe"
                  onClick={() => { setSubError(null); setGate('checkout') }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  Subscribe monthly - {quota?.priceLabel || '$4.99'}
                </button>
                <button
                  type="button"
                  data-testid="proforma-paywall-back"
                  onClick={() => setGate('none')}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Back to the proforma
                </button>
              </div>
            </div>
          )}

          {gate === 'checkout' && (
            <div className="space-y-2.5" data-testid="proforma-checkout">
              <p className="text-sm font-bold text-foreground">Start Pro - {quota?.priceLabel || '$4.99'}/month</p>
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-2.5 flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Demo checkout - no card is charged in this build. Subscribing activates Pro for
                  30 days immediately; cancel any time from the Pro chip.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={19}
                  placeholder="Card number - e.g. 4242 4242 4242 4242"
                  value={demoCard.number}
                  onChange={(e) => setDemoCard((c) => ({ ...c, number: e.target.value.replace(/[^\d ]/g, '').slice(0, 19) }))}
                  data-testid="proforma-card-number"
                  aria-label="Card number"
                  className="h-9 text-sm bg-card"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={demoCard.exp}
                    onChange={(e) => setDemoCard((c) => ({ ...c, exp: e.target.value.replace(/[^\d]/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5) }))}
                    data-testid="proforma-card-exp"
                    aria-label="Expiry month and year"
                    className="h-9 text-sm bg-card"
                  />
                  <Input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    placeholder="CVC"
                    value={demoCard.cvc}
                    onChange={(e) => setDemoCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                    data-testid="proforma-card-cvc"
                    aria-label="Security code"
                    className="h-9 text-sm bg-card"
                  />
                </div>
              </div>
              {subError && <p className="text-xs font-semibold text-destructive">{subError}</p>}
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <button
                  type="button"
                  data-testid="proforma-checkout-pay"
                  onClick={() => void subscribePro()}
                  disabled={subBusy || demoCard.number.replace(/\D/g, '').length < 12 || demoCard.exp.length < 4 || demoCard.cvc.length < 3}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-opacity disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {subBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
                  Pay {quota?.priceLabel || '$4.99'} &amp; start Pro
                </button>
                <button
                  type="button"
                  data-testid="proforma-checkout-back"
                  onClick={() => { setSubError(null); setGate('paywall') }}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {gate === 'subscribed' && (
            <div className="space-y-2.5" data-testid="proforma-subscribed">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/15 shrink-0">
                  <Check className="w-4 h-4 text-blue-600" />
                </span>
                <p className="text-sm font-bold text-foreground">Pro is active</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unlimited proforma questions
                {quota?.periodEnd ? ` until ${quota.periodEnd.slice(0, 10)}` : ''}. Manage or cancel
                any time from the Pro chip up top.
              </p>
              <button
                type="button"
                data-testid="proforma-subscribed-continue"
                onClick={finishCompletion}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Continue to my proforma
              </button>
            </div>
          )}

          {gate === 'manage' && (
            <div className="space-y-2.5" data-testid="proforma-manage">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-blue-600 shrink-0" />
                <p className="text-sm font-bold text-foreground">Pro subscription</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Active{quota?.periodEnd ? ` until ${quota.periodEnd.slice(0, 10)}` : ''} - unlimited
                proforma questions. Cancelling ends Pro immediately and returns you to the 3 free
                daily questions.
              </p>
              {subError && <p className="text-xs font-semibold text-destructive">{subError}</p>}
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <button
                  type="button"
                  data-testid="proforma-manage-cancel"
                  onClick={() => void cancelPro()}
                  disabled={subBusy}
                  className="inline-flex items-center justify-center rounded-full border border-destructive/40 px-4 py-2 text-xs font-bold text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {subBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Cancel subscription'}
                </button>
                <button
                  type="button"
                  data-testid="proforma-manage-back"
                  onClick={() => { setSubError(null); setGate('none') }}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Back to the proforma
                </button>
              </div>
            </div>
          )}

          {gate === 'cancelled' && (
            <div className="space-y-2.5" data-testid="proforma-cancelled">
              <p className="text-sm font-bold text-foreground">Pro cancelled</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                You&apos;re back on the free plan - {quota?.remaining ?? 0} of 3 questions left
                today, the full 3 return at midnight UTC ({quota?.resetDay || 'tomorrow'}).
              </p>
              <button
                type="button"
                data-testid="proforma-cancelled-back"
                onClick={() => setGate('none')}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Back to the proforma
              </button>
            </div>
          )}
        </div>
      )}

      {model && !noPosts && (
        <>
          {/* ============ v284 CHAT ZONE (user: "make the profoma like
              chat zone like ai") ============ */}
          {/* The v264 one-screen builder became a ChatGPT-style thread: the
              agent asks WHAT / WHERE / WHEN / BUDGET in bubbles, every pick
              echoes back as a user bubble, the live comparison lands as the
              agent's work report, and the sticky BUILD button stays docked
              under the thread. Same state, same handlers, same testids - the
              fold/unfold panels are gone because a chat never hides its
              quick replies. */}
          {gate === 'none' && !askDone && (
            <div
              className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5 space-y-2.5"
              data-testid="proforma-ask"
            >
              <div
                ref={threadRef}
                className="max-h-[58dvh] overflow-y-auto scrollbar-thin space-y-2.5 pr-0.5"
                data-testid="proforma-chat-thread"
              >
                {/* greeting */}
                <AgentBubble>
                  <p className="text-sm font-bold text-foreground">Hi - I&apos;m the Bomay proforma agent</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Answer the bubbles below and I&apos;ll price your list from real community posts. Nothing is invented.
                  </p>
                </AgentBubble>

                {/* Q1 - WHAT (the item list) */}
                <AgentBubble testid="builder-items">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">ITEMS</p>
                  <p className="text-sm font-bold text-foreground">What&apos;s on the list?</p>
                  <div className="mt-2 space-y-2">
                    {chosenNames.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {chosenNames.map((name) => (
                          <span
                            key={name}
                            data-testid="ask-chosen-item"
                            className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                          >
                            <span className="max-w-[10rem] truncate">{name}</span>
                            <button
                              type="button"
                              data-testid="ask-chosen-item-remove"
                              aria-label={`Remove ${name} from the list`}
                              onClick={() => removeListedItem(name)}
                              className="opacity-80 hover:opacity-100 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {model.items.map((it) => {
                        const on = !!onItems[it.name]
                        return (
                          <button
                            type="button"
                            key={it.name}
                            data-testid="ask-item-chip"
                            aria-pressed={on}
                            onClick={() => toggleItem(it.name)}
                            className={cn(chipBase, on ? chipOn : chipOff)}
                          >
                            {it.name}
                            <span className={cn('ml-1 text-[10px]', on ? 'opacity-80' : 'opacity-60')}>({it.count})</span>
                          </button>
                        )
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="text"
                        maxLength={60}
                        placeholder="Or type an item (e.g. Door fittings)"
                        value={askNewItem}
                        onChange={(e) => setAskNewItem(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTypedItem() } }}
                        data-testid="ask-item-input"
                        aria-label="Type an item for the list"
                        className="h-8 min-w-[10rem] flex-1 text-sm bg-background"
                      />
                      <button
                        type="button"
                        data-testid="ask-item-add"
                        onClick={addTypedItem}
                        disabled={!askNewItem.trim()}
                        className="h-8 shrink-0 rounded-full border border-primary/40 px-3 text-xs font-semibold text-primary transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </AgentBubble>
                {chosenNames.length > 0 && (
                  <UserBubble testid="chat-user-items">
                    {chosenNames.length} item{chosenNames.length === 1 ? '' : 's'}: {chosenNames.slice(0, 4).join(', ')}
                    {chosenNames.length > 4 ? ` +${chosenNames.length - 4} more` : ''}
                  </UserBubble>
                )}

                {/* Q2 - WHERE (places compare) */}
                <AgentBubble testid="builder-places">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">PLACES</p>
                  <p className="text-sm font-bold text-foreground">Where are you shopping?</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    The first place is the main stop - up to {MAX_PLACES} compared.
                  </p>
                  <div className="mt-2 space-y-2">
                    {myPlaces.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {myPlaces.map((p, i) => (
                          <span
                            key={p}
                            data-testid="proforma-place-chip"
                            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
                          >
                            <span className="max-w-[10rem] truncate">
                              {shortOf(p)}
                              {i === 0 ? ' · main stop' : ''}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${p} from the comparison`}
                              onClick={() => setMyPlaces((prev) => prev.filter((x) => x.toLowerCase() !== p.toLowerCase()))}
                              className="opacity-70 hover:opacity-100 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {model.places.slice(0, 6).map((pl) => {
                        const on = myPlaces.some((p) => p.toLowerCase() === pl.key.toLowerCase())
                        return (
                          <button
                            type="button"
                            key={pl.key}
                            data-testid="ask-where-chip"
                            aria-pressed={on}
                            onClick={() => togglePlace(pl.key)}
                            className={cn(chipBase, on ? chipOn : chipOff)}
                          >
                            <MapPin className="w-3 h-3 mr-1 inline shrink-0" />
                            {pl.short}
                          </button>
                        )
                      })}
                    </div>
                    {/* v268 mobile: the typed place wraps under the field
                        below 640px - min-w-[10rem] + the button overflowed
                        the panel 19px right at 320px. */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Input
                        type="text"
                        maxLength={80}
                        placeholder="Or type your place (e.g. Hawassa, Bahir Dar)"
                        value={askPlace}
                        onChange={(e) => setAskPlace(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyAskPlace() } }}
                        data-testid="ask-where-input"
                        aria-label="Type a shopping location"
                        className="h-8 min-w-0 sm:min-w-[10rem] flex-1 text-sm bg-background"
                      />
                      <button
                        type="button"
                        data-testid="ask-where-apply"
                        onClick={applyAskPlace}
                        disabled={!askPlace.trim()}
                        className="h-8 shrink-0 rounded-full border border-primary/40 px-3 text-xs font-semibold text-primary transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        {myPlaces.length ? 'Add place too' : 'Use this place'}
                      </button>
                    </div>
                  </div>
                </AgentBubble>
                {myPlaces.length > 0 && (
                  <UserBubble testid="chat-user-places">
                    {myPlaces.map((p, i) => (i === 0 ? `${shortOf(p)} (main)` : shortOf(p))).join(' → ')}
                  </UserBubble>
                )}

                {/* Q3 - WHEN (payment / visiting dates) */}
                <AgentBubble testid="builder-dates">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">DATES</p>
                  <p className="text-sm font-bold text-foreground">When are you paying?</p>
                  <div className="mt-2 space-y-2">
                    {fromShort && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground" data-testid="builder-date-from">
                          <CalendarDays className="w-3 h-3 text-primary shrink-0" />
                          From {fromShort}
                          <button type="button" aria-label="Clear the from date" onClick={() => setVisitFrom('')} className="opacity-70 hover:opacity-100 cursor-pointer">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                        {toShort && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground" data-testid="builder-date-to">
                            <CalendarDays className="w-3 h-3 text-primary shrink-0" />
                            To {toShort}
                            <button type="button" aria-label="Clear the to date" onClick={() => setVisitTo('')} className="opacity-70 hover:opacity-100 cursor-pointer">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {ASK_WHEN.map((w) => (
                        <button
                          type="button"
                          key={w.label}
                          data-testid="ask-when-chip"
                          onClick={() => {
                            setVisitFrom(isoDay(new Date(Date.now() + w.fromDays * 86400000)))
                            setVisitTo(isoDay(new Date(Date.now() + w.toDays * 86400000)))
                          }}
                          className={cn(chipBase, chipOff)}
                        >
                          <CalendarDays className="w-3 h-3 mr-1 inline shrink-0" />
                          {w.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        data-testid="ask-when-skip"
                        onClick={() => { setVisitFrom(''); setVisitTo('') }}
                        className={cn(chipBase, chipOff)}
                      >
                        Just researching
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="date"
                        value={visitFrom}
                        onChange={(e) => setVisitFrom(e.target.value)}
                        data-testid="ask-when-from"
                        aria-label="From date"
                        className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                      <input
                        type="date"
                        value={visitTo}
                        onChange={(e) => setVisitTo(e.target.value)}
                        data-testid="ask-when-to"
                        aria-label="To date"
                        className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                  </div>
                </AgentBubble>
                {visitSpan && <UserBubble testid="chat-user-dates">{visitSpan}</UserBubble>}

                {/* Q4 - BUDGET (optional, with the live verdict preview) */}
                <AgentBubble testid="builder-budget">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">BUDGET</p>
                  <p className="text-sm font-bold text-foreground">
                    What&apos;s the budget? <span className="text-[11px] font-medium text-muted-foreground">(optional)</span>
                  </p>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder={`Amount in ${cur || 'your currency'}`}
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        data-testid="ask-budget-input"
                        aria-label="Your budget for the list"
                        className="h-8 min-w-[9rem] flex-1 text-sm bg-card"
                      />
                    </div>
                    {myTotals && safe != null && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          data-testid="ask-budget-typical"
                          onClick={() => setBudget(String(Math.round(myTotals!.av)))}
                          className={cn(chipBase, chipOff)}
                        >
                          Typical · {money(myTotals!.av, cur)}
                        </button>
                        <button
                          type="button"
                          data-testid="ask-budget-safe"
                          onClick={() => setBudget(String(safe!))}
                          className={cn(chipBase, chipOff)}
                        >
                          Safe · {money(safe!, cur)}
                        </button>
                      </div>
                    )}
                    {verdict && (
                      <p className="text-[11px] text-muted-foreground leading-relaxed" data-testid="proforma-chat-verdict">
                        {verdict}
                      </p>
                    )}
                  </div>
                </AgentBubble>
                {budgetNum > 0 && (
                  <UserBubble testid="chat-user-budget">Budget {money(budgetNum, cur)}</UserBubble>
                )}

                {/* Q5 - the agent's work report: the live comparison */}
                {compareScope && (
                  <AgentBubble testid="proforma-chat-compare">
                    <p className="text-sm font-bold text-foreground">Here&apos;s what the community charges right now</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Real posts only - tap Build proforma when the list looks right.
                    </p>
                    <div className="mt-2 space-y-2" data-testid="proforma-compare">
                      {compareScope.cards.map((card) => (
                        <div key={card.name} className="rounded-xl border border-border bg-card p-3" data-testid="proforma-compare-card">
                          <p className="text-sm font-bold text-foreground">{card.name}</p>
                          {card.rows.length ? (
                            <>
                              <div className="mt-1 divide-y divide-border/70">
                                {card.rows.map((r, i) => (
                                  <div key={r.post.id} className="py-1.5 flex items-center gap-2 text-xs min-w-0" data-testid="proforma-compare-row">
                                    <span className="text-muted-foreground flex-1 min-w-0 truncate">
                                      {r.place} · {r.date}
                                    </span>
                                    {i === 0 && (
                                      <span
                                        className="shrink-0 rounded-full bg-blue-100 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-300"
                                        data-testid="proforma-lowest-badge"
                                      >
                                        Lowest
                                      </span>
                                    )}
                                    <span className="font-bold text-foreground shrink-0">{money(r.price, cur)}</span>
                                    {r.est && <span className="text-[10px] text-muted-foreground shrink-0">est.</span>}
                                  </div>
                                ))}
                              </div>
                              {card.more > 0 && (
                                <p className="mt-1 text-[10px] text-muted-foreground">+ {card.more} more post{card.more === 1 ? '' : 's'}</p>
                              )}
                            </>
                          ) : (
                            <p className="mt-1 text-xs text-muted-foreground" data-testid="proforma-compare-nodata">
                              No prices posted yet - a research task can fill this gap.
                            </p>
                          )}
                        </div>
                      ))}
                      {compareScope.total != null ? (
                        <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 flex items-center justify-between gap-2" data-testid="proforma-total-cheapest">
                          <p className="text-sm font-bold text-foreground">Total, cheapest place</p>
                          <b className="text-sm font-black text-foreground" data-testid="proforma-total-cheapest-value">
                            {money(compareScope.total, cur)}
                          </b>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground" data-testid="proforma-total-empty">
                          None of these items has a price yet - the total appears with the first real post. Nothing is invented.
                        </p>
                      )}
                    </div>
                  </AgentBubble>
                )}
              </div>

              {/* BUILD PROFORMA - docked under the thread; the same charging
                  moment v263 defined (one finished proforma = one question) */}
              <div className="sticky bottom-1 -mx-1 px-1 pt-1 z-10">
                <div className="rounded-xl bg-gradient-to-t from-background via-background/95 to-transparent pt-2 pb-1 px-1">
                  <button
                    type="button"
                    data-testid="proforma-build"
                    onClick={() => void completeProforma()}
                    className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-md transition-colors hover:bg-primary/90 cursor-pointer"
                  >
                    Build proforma
                  </button>
                  <p className="mt-1 text-center text-[10px] text-muted-foreground">
                    One finished proforma = one question · 3 free every day, unlimited with Pro
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ============ v249 AI-ONLY RESULTS ============ */}
          {/* User: "remove this" (screenshot of the bare "YOUR SHOPPING
              LIST" editor with the Find / Compare / Plan tabs). The list
              editor, the visiting date pickers and the tab bar are GONE -
              when the conversation completes, its answers BECOME the
              results: each answer restated with an Edit button that
              re-opens exactly that question, followed by the real numbers
              the tabs used to show. Same honest data, no bare form. */}
          {gate === 'none' && askDone && (
            emptyList ? (
              <button
                type="button"
                data-testid="proforma-reopen"
                onClick={openBuilder}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-opacity hover:bg-primary/90 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Plan my shopping with AI
              </button>
            ) : (
              <div className="mt-3 space-y-2.5" data-testid="proforma-chat-results">
                {/* the conversation echoes back before the agent's answer */}
                {chosenNames.length > 0 && (
                  <UserBubble testid="chat-user-items">
                    {chosenNames.length} item{chosenNames.length === 1 ? '' : 's'}: {chosenNames.slice(0, 4).join(', ')}
                    {chosenNames.length > 4 ? ` +${chosenNames.length - 4} more` : ''}
                  </UserBubble>
                )}
                {myPlaces.length > 0 && (
                  <UserBubble testid="chat-user-places">
                    {myPlaces.map((p, i) => (i === 0 ? `${shortOf(p)} (main)` : shortOf(p))).join(' \u2192 ')}
                  </UserBubble>
                )}
                {visitSpan && <UserBubble testid="chat-user-dates">{visitSpan}</UserBubble>}
                {budgetNum > 0 && (
                  <UserBubble testid="chat-user-budget">Budget {money(budgetNum, cur)}</UserBubble>
                )}
                <AgentBubble testid="proforma-agent-results">
                  <p className="text-sm font-bold text-foreground">Your proforma is ready</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Priced from real community posts - tap Edit on any answer and the chat reopens exactly that question.
                  </p>
                </AgentBubble>
                <div
                  className="rounded-xl border border-border bg-card/40 p-3.5 space-y-3 sm:ml-9"
                  data-testid="proforma-results"
                >
                {/* ---- the four answers, each re-openable ---- */}
                <div className="flex items-center gap-2 flex-wrap text-sm text-foreground">
                  <span className="inline-flex items-center gap-1.5 min-w-0 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    {myPlaces.length > 1 ? (
                      <span className="flex gap-1 flex-wrap items-center">
                        {myPlaces.map((p, i) => (
                          <span
                            key={p}
                            data-testid="proforma-where-chip"
                            title={i === 0 ? 'Main stop' : 'Extra stop'}
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs font-bold',
                              i === 0
                                ? 'bg-primary/10 text-primary border border-primary/30'
                                : 'bg-accent text-foreground border border-border',
                            )}
                          >
                            {shortOf(p)}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <b className="truncate max-w-[14rem]">{myShort}</b>
                    )}
                  </span>
                  <button
                    type="button"
                    data-testid="proforma-edit-where"
                    aria-label="Edit the location"
                    onClick={openBuilder}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="flex items-start gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-muted-foreground pt-1.5 shrink-0">List</span>
                  <div className="flex gap-1.5 flex-wrap flex-1 min-w-0">
                    {chosenNames.map((name) => (
                      <span
                        key={name}
                        data-testid="compass-list-chip"
                        title={
                          customItems.includes(name)
                            ? 'Typed by you - priced once the community posts it'
                            : 'Added by you - the community posts prices for this'
                        }
                        className={cn(chipBase, 'inline-flex items-center gap-1.5', chipOn)}
                      >
                        {name}
                        <button
                          type="button"
                          data-testid="compass-list-remove"
                          aria-label={`Remove ${name} from the list`}
                          onClick={() => removeListedItem(name)}
                          className="cursor-pointer opacity-70 hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    data-testid="proforma-edit-items"
                    aria-label="Edit the list"
                    onClick={openBuilder}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap text-sm text-foreground">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <CalendarDays className="w-3.5 h-3.5 text-primary shrink-0" />
                    {visitSpan || 'Just researching'}
                  </span>
                  <button
                    type="button"
                    data-testid="proforma-edit-when"
                    aria-label="Edit the dates"
                    onClick={openBuilder}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap text-sm text-foreground">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Wallet className="w-3.5 h-3.5 text-primary shrink-0" />
                    {budgetNum > 0 ? (
                      <>Budget <b>{money(budgetNum, cur)}</b></>
                    ) : (
                      'No budget yet'
                    )}
                  </span>
                  <button
                    type="button"
                    data-testid="proforma-edit-budget"
                    aria-label="Edit the budget"
                    onClick={openBuilder}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>


                {/* ---- v264 AGENT ACTIVITY (the mockup's checklist) ---- */}
                <div className="rounded-xl border border-border bg-card/60 p-3.5" data-testid="proforma-agent-activity">
                  <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <ListChecks className="w-4 h-4 text-primary shrink-0" />
                    Agent activity
                  </h5>
                  <ul className="mt-1.5 space-y-1 text-xs text-foreground">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Planned the item list ({chosenNames.length} item{chosenNames.length === 1 ? '' : 's'})
                    </li>
                    <li className="flex items-center gap-1.5" data-testid="proforma-agent-reports">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Checked community prices ({numReports} report{numReports === 1 ? '' : 's'} at {myShort})
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Compared {myPlaces.length || 1} chosen place{myPlaces.length === 1 ? '' : 's'} across the marketplace
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      Adjusted for the payment date{visitSpan ? ` (${visitSpan})` : ' - none set'}
                    </li>
                    {researchItems.length > 0 && (
                      <li className="flex items-center gap-1.5" data-testid="proforma-agent-waiting">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" aria-hidden />
                        Waiting on {researchItems.length} research task{researchItems.length === 1 ? '' : 's'}
                      </li>
                    )}
                  </ul>
                </div>

                {/* ---- v264 THE PROFORMA TABLE (the mockup's PROFORMA panel) ---- */}
                {/* Item / Qty / Unit price / Source / Confidence, priced at the
                    main stop from REAL posts. Qty feeds the totals (low /
                    likely / high) and the budget check follows. No data says
                    "No data" honestly and points at the research task. */}
                <div className="rounded-xl border border-border bg-card p-3.5" data-testid="proforma-table">
                  <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    Proforma
                  </h5>
                  <div className="mt-2 overflow-x-auto scrollbar-thin">
                    <table className="w-full text-xs sm:min-w-[420px]">
                      <thead>
                        <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
                          <th className="py-1.5 pr-2 font-bold">Item</th>
                          <th className="py-1.5 pr-2 font-bold w-16">Qty</th>
                          <th className="py-1.5 pr-2 font-bold">Unit price</th>
                          <th className="py-1.5 pr-2 font-bold hidden sm:table-cell">Source</th>
                          <th className="py-1.5 font-bold">Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {chosenNames.map((name) => {
                          const s = model!.per(name, myPlace)
                          const q = qtyMap[name] ?? 1
                          const conf = s ? (s.n >= 3 ? 'High' : s.n === 2 ? 'Medium' : 'Low') : 'No data'
                          return (
                            <tr key={name} data-testid="proforma-table-row">
                              <td className="py-2 pr-2 font-semibold text-foreground max-w-[9rem] truncate">
                                {name}
                                <span className="block sm:hidden text-[10px] font-normal text-muted-foreground">
                                  {s ? `${s.n} report${s.n === 1 ? '' : 's'} · ${myShort}` : 'Research task open'}
                                </span>
                              </td>
                              <td className="py-2 pr-2">
                                <span className="inline-flex items-center rounded-full border border-border overflow-hidden" data-testid="proforma-qty">
                                  <button
                                    type="button"
                                    aria-label={`One less ${name}`}
                                    onClick={() => bumpQty(name, -1)}
                                    className="w-5 h-6 inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="w-6 text-center font-bold text-foreground" data-testid="proforma-qty-value">{q}</span>
                                  <button
                                    type="button"
                                    aria-label={`One more ${name}`}
                                    onClick={() => bumpQty(name, 1)}
                                    className="w-5 h-6 inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </span>
                              </td>
                              <td className="py-2 pr-2 font-bold text-foreground whitespace-nowrap">
                                {s ? money(s.av, cur) : <span className="text-muted-foreground font-semibold">No data</span>}
                              </td>
                              <td className="py-2 pr-2 text-muted-foreground hidden sm:table-cell">
                                {s ? `${s.n} report${s.n === 1 ? '' : 's'} · ${myShort}` : 'Research task open'}
                              </td>
                              <td className="py-2">
                                <span
                                  className={cn(
                                    'inline-block rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap',
                                    conf === 'High'
                                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                                      : conf === 'Medium'
                                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                                        : conf === 'Low'
                                          ? 'bg-accent text-foreground'
                                          : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
                                  )}
                                  data-testid="proforma-confidence"
                                >
                                  {conf}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  {myTotals && (
                    <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-border pt-2.5" data-testid="proforma-totals">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Low</p>
                        <b className="text-sm text-foreground">{money(myTotals.lo, cur)}</b>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Likely</p>
                        <b className="text-sm text-foreground">{money(myTotals.av, cur)}</b>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">High</p>
                        <b className="text-sm text-foreground">{money(myTotals.hi, cur)}</b>
                      </div>
                    </div>
                  )}
                  {budgetNum > 0 && myTotals && (
                    <p className="mt-2 text-xs font-bold text-foreground" data-testid="proforma-budget-check">
                      Budget check: {budgetNum >= myTotals.av ? 'under' : 'over'} by {money(Math.abs(budgetNum - myTotals.av), cur)}
                    </p>
                  )}
                </div>

                {/* ---- v264 RESEARCH TASKS (the mockup's bounty card) ---- */}
                {/* Chosen items with NO real price anywhere in scope. Approving
                    posts a RESEARCH bounty through /api/quests - the same route
                    the Link tab's bounty reel reads - so price hunters collect
                    the missing number for real. Guests are asked to sign in. */}
                {researchItems.length > 0 && (
                  <div
                    className="rounded-xl border border-amber-300/60 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-500/10 p-3.5 space-y-2.5"
                    data-testid="proforma-research"
                  >
                    <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <FlaskConical className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      Research task{researchItems.length > 1 ? 's' : ''} open
                    </h5>
                    <p className="text-[11px] text-muted-foreground">
                      No community price for these yet. Approve a bounty and price hunters collect the real numbers - paid after review.
                    </p>
                    {researchItems.map((c) => {
                      const st = researchOf(c.name)
                      return (
                        <div key={c.name} className="rounded-lg border border-border bg-card p-3 space-y-2" data-testid="proforma-research-card">
                          <p className="text-xs font-bold text-foreground">{c.name} price in {myShort}</p>
                          <p className="text-[11px] text-muted-foreground">
                            Collect the shelf price, shop name, photo, GPS and receipt. Reward {money(parseFloat(st.amount) || 0, researchCur)} - held until review.
                          </p>
                          {st.done ? (
                            <p className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400" data-testid="proforma-research-posted">
                              <Check className="w-3.5 h-3.5" />
                              Bounty posted - price hunters see it on the Link tab.
                            </p>
                          ) : !st.open ? (
                            <button
                              type="button"
                              data-testid="proforma-research-approve"
                              onClick={() => {
                                if (!quota?.signedIn) {
                                  window.dispatchEvent(new CustomEvent('circub:auth-expired', { detail: { reason: 'Sign in to open a research bounty' } }))
                                  return
                                }
                                patchResearch(c.name, { open: true })
                              }}
                              className="w-full rounded-lg border border-amber-500/60 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 transition-colors hover:bg-amber-500/10 cursor-pointer"
                            >
                              Approve bounty
                            </button>
                          ) : (
                            <div className="space-y-1.5" data-testid="proforma-research-form">
                              <div className="flex gap-1.5 min-w-0">
                                <input
                                  value={st.amount}
                                  onChange={(e) => patchResearch(c.name, { amount: e.target.value })}
                                  type="number"
                                  min="0"
                                  step="any"
                                  aria-label="Reward amount"
                                  data-testid="proforma-research-amount"
                                  className="h-8 w-24 shrink-0 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                                />
                                <span className="text-xs font-bold text-muted-foreground self-center shrink-0">{researchCur}</span>
                                <input
                                  value={st.contact}
                                  onChange={(e) => patchResearch(c.name, { contact: e.target.value })}
                                  placeholder="Your contact - phone / WhatsApp"
                                  maxLength={200}
                                  aria-label="Your contact for the bounty"
                                  data-testid="proforma-research-contact"
                                  className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                                />
                              </div>
                              {st.error && <p className="text-[11px] text-red-600 dark:text-red-400" data-testid="proforma-research-error">{st.error}</p>}
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  data-testid="proforma-research-submit"
                                  disabled={st.busy}
                                  onClick={() => void approveResearchBounty(c.name)}
                                  className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:bg-primary/90 disabled:opacity-60 cursor-pointer"
                                >
                                  {st.busy ? 'Posting...' : 'Post the bounty'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => patchResearch(c.name, { open: false, error: null })}
                                  className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* ---- the real numbers - what the tabs used to show ---- */}
                {/* ---- the real numbers - what the tabs used to show ---- */}
                {myTotals ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="border-l-4 border-blue-500 pl-3" data-testid="compass-stat-avg">
                        <b className="block text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                          {money(myTotals.av, cur)}
                        </b>
                        <span className="text-xs text-muted-foreground">Average for the list</span>
                      </div>
                      <div className="border-l-4 border-blue-400 pl-3" data-testid="compass-stat-low">
                        <b className="block text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                          {money(myTotals.lo, cur)}
                        </b>
                        <span className="text-xs text-muted-foreground">Lowest for the list</span>
                      </div>
                      <div className="border-l-4 border-amber-500 pl-3" data-testid="compass-stat-high">
                        <b className="block text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                          {money(myTotals.hi, cur)}
                        </b>
                        <span className="text-xs text-muted-foreground">Highest for the list</span>
                      </div>
                    </div>
                    {/* Range bar only when the list actually spans a range -
                        single-post lists have lo == hi and a bar would be noise. */}
                    {myTotals.hi > myTotals.lo && (
                      <div>
                        <div
                          className="relative h-2.5 rounded-full bg-gradient-to-r from-blue-500 via-amber-400 to-amber-500"
                          data-testid="compass-range"
                        >
                          <span
                            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-5 rounded bg-foreground"
                            style={{ left: `${rangePct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-muted-foreground mt-1.5">
                          <span>{money(myTotals.lo, cur)}</span>
                          <span>{money(myTotals.hi, cur)}</span>
                        </div>
                      </div>
                    )}
                    <div
                      className="pt-3 border-t border-dashed border-border flex items-center gap-2.5 flex-wrap text-sm text-muted-foreground"
                      data-testid="compass-trend"
                    >
                      {trend == null ? (
                        <span>No month-over-month trend yet - more posts are needed.</span>
                      ) : (
                        <>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
                              trend > 0
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
                            )}
                          >
                            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {trend > 0 ? '+' : ''}
                            {trend}%
                          </span>
                          <span>
                            Prices {trend > 0 ? 'rose' : trend < 0 ? 'fell' : 'held'}{' '}
                            {Math.abs(trend)}% this month at {myShort}.
                          </span>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground" data-testid="ai-results-nodata">
                    None of your list items have prices at {myShort} yet - post one from the composer
                    and the numbers appear here. Nothing is invented.
                  </p>
                )}

                {/* v250 YOUR LOCATIONS compared - every chosen stop priced
                    for the list, cheapest of yours badged; tap Shop here to
                    make a stop the primary one (the headline stats follow). */}
                {myPlaceRows.length > 1 && (
                  <div
                    className="rounded-xl border border-border bg-primary/5 p-3.5"
                    data-testid="compass-my-places"
                  >
                    <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-primary shrink-0" />
                      Your {myPlaces.length} locations, compared
                    </h5>
                    <div className="mt-2 divide-y divide-border" data-testid="compass-my-place-list">
                      {myPlaceRows.map((r) => {
                        const isPrimary = r.key === myPlace
                        const isCheapest = r.key === cheapestMineKey
                        return (
                          <div
                            key={r.key}
                            className="py-2 flex items-center gap-2.5 min-w-0"
                            data-testid="compass-my-place-row"
                          >
                            <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate flex items-center gap-1.5">
                                <span className="truncate">{r.short}</span>
                                {isPrimary && (
                                  <span className="shrink-0 rounded-full bg-primary/10 border border-primary/30 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                    Main stop
                                  </span>
                                )}
                                {isCheapest && (
                                  <span className="shrink-0 rounded-full bg-blue-500/15 border border-blue-500/30 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                                    Cheapest of yours
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {r.t
                                  ? `Typical ${money(r.t.av, cur)} · low ${money(r.t.lo, cur)} - high ${money(r.t.hi, cur)}`
                                  : 'No prices for this list here yet'}
                              </p>
                            </div>
                            {!isPrimary && r.t && (
                              <button
                                type="button"
                                onClick={() => choosePrimary(r.key)}
                                className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                              >
                                Shop here
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* v250 THE POSTERS on the proforma (user: "show the posters
                    on the proforma too"): the real posts behind these
                    numbers, each with its poster - avatar initials, name,
                    local post count, place and helpful votes. Nothing is
                    invented: rows render only when real posts back the
                    list, your own chosen stops first. */}
                {posterPosts.length > 0 && (
                  <div
                    className="rounded-xl border border-border bg-card/60 p-3.5"
                    data-testid="compass-posters"
                  >
                    <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                      The posters behind these prices
                    </h5>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Real people who posted the prices your proforma uses.
                    </p>
                    <div className="mt-1 divide-y divide-border" data-testid="compass-poster-list">
                      {posterPosts.map(({ post: pp, place, mine }) => (
                        <div
                          key={pp.id}
                          className="py-2 flex items-center gap-2.5 min-w-0"
                          data-testid="compass-poster-row"
                        >
                          <span className="w-7 h-7 rounded-full bg-slate-900 dark:bg-primary text-white flex items-center justify-center font-black text-[10px] shrink-0">
                            {initialsOf(pp.author.name)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-foreground truncate flex items-center gap-1.5">
                              <span className="truncate" data-testid="compass-poster-name">
                                {pp.author.name || 'Local hustler'}
                              </span>
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1 flex-wrap">
                              {pp.author.localPostCount ? (
                                <span className="shrink-0 font-semibold text-blue-700 dark:text-blue-400">
                                  {pp.author.localPostCount} post{pp.author.localPostCount === 1 ? '' : 's'}
                                </span>
                              ) : null}
                              {mine && (
                                <span className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-primary/10 border border-primary/30 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                  <MapPin className="w-2.5 h-2.5" />
                                  your stop
                                </span>
                              )}
                              <span className="truncate">
                                {pp.productName} · {shortOf(place)}
                                {pp.helpfulCount ? ` · ${pp.helpfulCount} helpful` : ''}
                              </span>
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-bold text-foreground">
                            {money(model.priceOf(pp), cur)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {myTotals && mover && (
                  <div className="rounded-xl bg-blue-500/10 border border-border p-3.5 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-foreground">
                      {mover.ch >= 5
                        ? `${mover.name} is up ${mover.ch}% this month. Budget toward the higher end and compare a few stalls.`
                        : 'Prices on your list are steady. Aim near the lowest price and haggle from there.'}
                    </p>
                  </div>
                )}

                {/* Safe amount + the verdict on the budget that was answered */}
                {myTotals && safe != null && (
                  <div>
                    <div className="rounded-xl bg-blue-500/10 border border-border p-3.5 flex items-start gap-2">
                      <Wallet className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-foreground">
                        To shop in {myPlace}
                        {visitSpan ? ` ${visitSpan}` : ''}, bring at least{' '}
                        <b data-testid="compass-safe-budget">{money(safe, cur)}</b>. That is the typical
                        total plus half the gap to the highest prices.
                        {vDays > 1 && (
                          <>
                            {' '}
                            Spread over {vDays} days that works out to about{' '}
                            <b data-testid="compass-per-day">{money(Math.ceil(safe / vDays), cur)} per day</b>.
                          </>
                        )}
                      </p>
                    </div>
                    {verdict && (
                      <p className="mt-2.5 text-sm text-foreground" data-testid="compass-budget-verdict">
                        {verdict}
                      </p>
                    )}
                  </div>
                )}

                {/* Budget locator: where the budget goes furthest.
                    Rendered whenever a budget was answered - even when the
                    given location itself has no prices, because the point is
                    to LOCATE the best real price for this list. */}
                {budgetNum > 0 && budgetPlaces.length > 0 && (
                  <div
                    className="rounded-xl border border-border bg-primary/5 p-3.5"
                    data-testid="compass-budget-locate"
                  >
                    <h5 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      Where your budget goes furthest
                    </h5>
                    {budgetBest ? (
                      <p
                        className="mt-1.5 text-sm text-foreground"
                        data-testid="compass-budget-locate-best"
                      >
                        <span className="inline-block rounded-full bg-blue-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white mr-1">
                          Best result
                        </span>{' '}
                        Within your {money(budgetNum, cur)} budget the best price is{' '}
                        <b>{budgetBest.short}</b> - the typical total there is{' '}
                        <b className="text-blue-600 dark:text-blue-400">
                          {money(budgetBest.total, cur)}
                        </b>
                        , {money(budgetNum - budgetBest.total, cur)} under budget - and that
                        total covers every item on your list.
                        {budgetBest.key === myPlace
                          ? ' That is the location you gave.'
                          : myTotals
                            ? ` From ${myShort} that saves ${money(myTotals.av - budgetBest.total, cur)}.`
                            : ''}
                      </p>
                    ) : bestFullAny ? (
                      <p
                        className="mt-1.5 text-sm text-foreground"
                        data-testid="compass-budget-locate-none"
                      >
                        No location prices your whole list inside your{' '}
                        {money(budgetNum, cur)} budget yet. The cheapest full-list total is{' '}
                        {bestFullAny.short} at <b>{money(bestFullAny.total, cur)}</b> -{' '}
                        {money(bestFullAny.total - budgetNum, cur)} over.
                      </p>
                    ) : (
                      budgetClosest && (
                        <p
                          className="mt-1.5 text-sm text-foreground"
                          data-testid="compass-budget-locate-partial"
                        >
                          No single location prices your whole list yet.{' '}
                          <b>{budgetClosest.short}</b> comes closest - it prices{' '}
                          {budgetClosest.covered} of {chosenNames.length}{' '}
                          {chosenNames.length === 1 ? 'item' : 'items'} at{' '}
                          <b>{money(budgetClosest.total, cur)}</b> typical for those. Post the
                          missing prices and the locator will match the full list.
                        </p>
                      )
                    )}
                    {myTotals && (
                      <p
                        className="mt-1.5 text-xs text-muted-foreground"
                        data-testid="compass-budget-locate-given"
                      >
                        At the location you gave ({myShort}) this list comes to{' '}
                        {money(myTotals.av, cur)} typical -{' '}
                        {givenFits
                          ? `${money(budgetNum - myTotals.av, cur)} inside your budget`
                          : `${money(myTotals.av - budgetNum, cur)} over your budget`}
                        .
                      </p>
                    )}
                    {/* Ranked place list: every place with a real price for
                        this list renders, cheapest full-list first, each row
                        carrying the community's HELPFUL votes - the
                        most-endorsed place wears a Most liked badge. */}
                    {budgetPlaces.length > 0 && (
                      <div
                        className="mt-2.5 rounded-lg border border-border bg-card divide-y divide-border overflow-hidden"
                        data-testid="compass-budget-place-list"
                      >
                        {budgetPlaces.map((p, i) => {
                          const full = p.covered === chosenNames.length
                          const fits = p.total <= budgetNum
                          // Exactly one badge: the first row that holds the
                          // highest helpful count (ties keep it on the
                          // higher-ranked = cheaper row).
                          const mostLiked =
                            p.likes > 0 &&
                            p.likes === budgetMaxLikes &&
                            budgetPlaces.findIndex((x) => x.likes === budgetMaxLikes) === i
                          return (
                            <div
                              key={p.key}
                              className="px-3 py-2.5 flex items-center gap-2.5"
                              data-testid="compass-budget-place-row"
                            >
                              <span className="text-[11px] font-bold text-muted-foreground w-4 shrink-0">
                                {i + 1}
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-foreground truncate flex items-center gap-1.5">
                                  <span className="truncate">{p.short}</span>
                                  {mostLiked && (
                                    <span
                                      className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400"
                                      data-testid="compass-budget-most-liked"
                                    >
                                      <ThumbsUp className="w-2.5 h-2.5" />
                                      Most liked
                                    </span>
                                  )}
                                </p>
                                <p
                                  className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5"
                                  data-testid="compass-budget-place-likes"
                                >
                                  <ThumbsUp className="w-3 h-3 shrink-0" />
                                  {p.likes} helpful
                                  {p.nPosts > 0 ? ` · ${p.nPosts} post${p.nPosts === 1 ? '' : 's'}` : ''}
                                </p>
                              </div>
                              <div className="text-right shrink-0" data-testid="compass-budget-place-fit">
                                <b
                                  className={cn(
                                    'block text-sm font-bold tracking-tight',
                                    full
                                      ? fits
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-amber-600 dark:text-amber-400'
                                      : 'text-foreground',
                                  )}
                                >
                                  {money(p.total, cur)}
                                </b>
                                <span className="block text-[10px] text-muted-foreground">
                                  {full
                                    ? fits
                                      ? 'fits your budget'
                                      : `${money(p.total - budgetNum, cur)} over`
                                    : `${p.covered} of ${chosenNames.length} items only`}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                    {budgetBest && budgetBest.key !== myPlace && (
                      <button
                        type="button"
                        data-testid="compass-budget-locate-switch"
                        onClick={() => choosePrimary(budgetBest.key)}
                        className="mt-2 rounded-full border border-blue-500/40 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
                      >
                        Shop at {budgetBest.short} instead
                      </button>
                    )}
                  </div>
                )}
                {budgetNum > 0 && budgetPlaces.length === 0 && (
                  <p
                    className="text-sm text-muted-foreground"
                    data-testid="compass-budget-locate-empty"
                  >
                    No community prices for this list ({chosenNames.slice(0, 3).join(', ')}
                    {chosenNames.length > 3 ? ` +${chosenNames.length - 3} more` : ''}) in{' '}
                    {cur || 'any currency'} yet - post a price and the budget locator will find
                    where your budget goes furthest.
                  </p>
                )}

                {/* Same list, other locations - cheapest first, one tap
                    moves the shopping there. */}
                <div>
                  <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    Same list, other locations
                  </h4>
                  {others.length ? (
                    <div className="mt-1 divide-y divide-border">
                      {others.map((o) => {
                        const diff = (o.total as number) - (myTotals ? myTotals.av : 0)
                        return (
                          <div key={o.key} className="py-2.5 flex items-center gap-3" data-testid="compass-alt-row">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">{o.short}</p>
                              <p className="text-xs text-muted-foreground">
                                Typical total {money(o.total as number, cur)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => choosePrimary(o.key)}
                              className={cn(
                                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                                diff < 0
                                  ? 'border-blue-500/40 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10'
                                  : 'border-border text-muted-foreground hover:text-foreground',
                              )}
                            >
                              {diff < 0 ? `${money(-diff, cur)} less` : `${money(diff, cur)} more`} &middot; switch
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      No other locations to compare yet - more posts will fill this in.
                    </p>
                  )}
                </div>
              </div>
              </div>
            )
          )}
        </>
      )}
    </Card>
  )
}
