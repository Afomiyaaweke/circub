'use client'

// v225: the community feed as a REAL TAB - the same full-space layout the
// Battle (feed) and Local tabs get, replacing the v224 slide-over panel the
// user found too cramped ("make the feed take more space like the link and
// battle"). Facebook-style: a centered post column (up to 680px) inside the
// full content area, a composer on top, and per-post actions:
//   Like / Comment / Share (copy a deep link) / Save (bookmark)
// Authors can also EDIT or DELETE their own posts inline (the PATCH/DELETE
// /api/posts/[id] endpoints existed already - this adds the UI).
//
// v226: removed the redundant tab header block ("Community feed" title,
// subtitle and the Recent/Top/Saved pill row) - the composer is now the
// first thing on screen and the feed reads like a real timeline. Seed
// posts are written as ordinary local members (no "TIP" badge, no
// emerald tint) so the feed looks like real people talking from day one.
//
// v266: THE FEED IS THE RECEIPT POSTING PLACE (user: "make the feed
// receipt posting place") - v259 put the receipt place on the Local tab;
// now the community Feed tab gets the SAME receipt posting flow: a sky
// banner above the composer plus a Receipt action in the composer row,
// one tap opens the camera/gallery picker IN THE SAME GESTURE (mobile
// browsers only open file pickers from a direct user touch), the same
// CreatePricePostModal takes the picked slip and the AI reads every item,
// price and date.
//
// v267: EVERY RECEIPT POST LIVES IN THE FEED (user: "make the post of all
// the receipt ... take them all to the feed and add some sample, remove all
// the first ones") - publishing the reviewed slip with destination="feed"
// creates ONE community post on /api/posts (merchant headline, itemized
// lines, total, the receipt photo) instead of local price rows on the Local
// tab, the Local tab's own receipt entries are removed, and three SAMPLE
// receipt posts (SEED_RECEIPT_POSTS) lead the feed so the format is visible
// from day one. Guests keep the sign-up gate (circub:auth-expired).

import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import {
  Send, Heart, MessageSquare, Image as ImageIcon, Smile, Loader2,
  Search, Bookmark, Share2, Pencil, Trash2, X, ReceiptText,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { authFetch } from '@/lib/auth-fetch'
import { cn } from '@/lib/utils'
import type { User, Post, Comment } from '@/lib/types'

const CreatePricePostModal = lazy(() => import('./create-price-post-modal').then((m) => ({ default: m.CreatePricePostModal })))
import type { CreatePricePostPrefill } from './create-price-post-modal'

interface CommunityFeedTabProps {
  me: User | null
  // ?community=<id> deep link - scroll to + flash one post, then clear.
  highlightPostId?: string | null
  onHighlightDone?: () => void
}

type SortMode = 'recent' | 'top' | 'saved'

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr)
  const now = Date.now()
  const diff = Math.floor((now - date.getTime()) / 1000)
  if (diff < 60) return `${diff}s`
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d`
  return date.toLocaleDateString()
}

// Seed posts shown when the feed is empty or as starter content.
// v226: written as ordinary local members with real-sounding names and
// cities (no "Mudayi Guides" brand account, no TIP badge) so the feed
// looks like real people talking from day one. They render mixed in with
// real user posts once people start posting. Seeds are display-only: they
// cannot be edited, deleted, shared or saved.
const SEED_POSTS: Post[] = [
  {
    id: 'seed-travel-agency',
    content: `How to find a reliable travel agency in your city:

1. Ask two recent customers — not the agency's own testimonials
2. Check they give a written itinerary BEFORE you pay anything
3. Pay a small deposit, never the full amount up front
4. Compare the same itinerary with a second agency — prices vary a lot

Post the quotes you get below and the community will tell you if they are fair.`,
    imageUrl: null,
    authorId: 'seed',
    author: {
      id: 'seed-1',
      name: 'Amina Yusuf',
      avatarColor: 'amber',
      headline: 'Frequent traveller',
      location: 'Kampala, Uganda',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'seed-coffee-shop',
    content: `Thinking of opening a coffee shop? The real checklist from locals who did it:

• Location first: foot traffic beats cheap rent every time
• Count the morning rush — stand outside 7-9am and count passers-by
• A used espresso machine saves you 60% vs new — ask me where
• Register the business BEFORE signing the lease (some landlords help with permits)

Ask anything in the comments — the guides here have opened shops in 12 cities.`,
    imageUrl: null,
    authorId: 'seed',
    author: {
      id: 'seed-2',
      name: 'Kwame Boateng',
      avatarColor: 'sky',
      headline: 'Coffee shop owner',
      location: 'Accra, Ghana',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: 'seed-deals-hunt',
    content: `3 ways to use Mudayi like a pro:

1. Scan before you buy — PriceLens tells you if the asking price is fair in your area
2. Follow locals in your city — their price posts show up in your Local feed automatically
3. Ask a guide — tap "Ask a local guide" on any scan result to get a human answer from someone who lives there

Post real prices and collect Helpful votes - the locals who share the most level up and earn mystery stickers.`,
    imageUrl: null,
    authorId: 'seed',
    author: {
      id: 'seed-3',
      name: 'Sara Okello',
      avatarColor: 'rose',
      headline: 'Deal hunter',
      location: 'Nairobi, Kenya',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
]

// v267: SAMPLE RECEIPT POSTS - the feed is where every receipt lives now,
// so the seeds show exactly what a receipt post looks like: the itemized
// slip as text (merchant headline, every line with its price, the total)
// plus the receipt photo. Same display-only rules as the other seeds -
// they cannot be edited, deleted, shared or saved.
const SEED_RECEIPT_POSTS: Post[] = [
  {
    id: 'seed-receipt-freshmart',
    content: `Receipt from Fresh Mart - 2026-11-10

2 x Coffee Beans - 11.00 ETB
1 x Yirga Cheffe 250g - 9.50 ETB
3 x Sugar 1kg - 6.00 ETB

Total: 26.50 ETB

Snapped the slip right at the till - coffee beans at 11 ETB a pack is the best Bole price I have seen this week.`,
    imageUrl: '/seed-images/receipt-slip-freshmart.jpg',
    authorId: 'seed',
    author: {
      id: 'seed-r1',
      name: 'Hanna Girma',
      avatarColor: 'sky',
      headline: 'Price hunter',
      location: 'Addis Ababa, Ethiopia',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
  },
  {
    id: 'seed-receipt-merkato',
    content: `Receipt from Merkato Spice House - 2026-11-09

1 x Berbere 1kg - 340.00 ETB
2 x Mitmita 250g - 120.00 ETB
1 x Korerima 200g - 85.00 ETB

Total: 665.00 ETB

The whole spice restock for less than 700 birr - post your slip if you found cheaper in Merkato.`,
    imageUrl: '/seed-images/receipt-slip-merkato.jpg',
    authorId: 'seed',
    author: {
      id: 'seed-r2',
      name: 'Dawit Tesfaye',
      avatarColor: 'emerald',
      headline: 'Home cook',
      location: 'Addis Ababa, Ethiopia',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 130).toISOString(),
  },
  {
    id: 'seed-receipt-techhub',
    content: `Receipt from TechHub Nairobi - 2026-11-08

1 x USB-C cable 2m - 450.00 KES
1 x 20W charger - 1,250.00 KES

Total: 1,700.00 KES

Receipt proof beats screenshots - the charger was quoted 1,800 KES at the mall kiosk two streets away.`,
    imageUrl: '/seed-images/receipt-slip-techhub.jpg',
    authorId: 'seed',
    author: {
      id: 'seed-r3',
      name: 'Sara Okello',
      avatarColor: 'rose',
      headline: 'Deal hunter',
      location: 'Nairobi, Kenya',
    },
    likes: [],
    reposts: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
]

export function CommunityFeedTab({ me, highlightPostId, onHighlightDone }: CommunityFeedTabProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  // v251: small first, load more - the first page is 10 posts and the
  // IntersectionObserver sentinel below the list fetches the next 10 while
  // the user scrolls (previously one 50-row burst with author + comments +
  // likes hydrated for every row). A deep link (?community=<id>) still asks
  // for a bigger first page so the flash-highlight finds its post.
  const [hasMore, setHasMore] = useState(false)
  const [nextOffset, setNextOffset] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const sentinelRef = useRef<HTMLLIElement | null>(null)
  const [draft, setDraft] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [posting, setPosting] = useState(false)
  const [uploading, setUploading] = useState(false)
  // v266 THE RECEIPT PLACE on the Feed tab - the same flow the Local tab
  // got in v259: the hidden picker must live in a ref so the first tap on
  // the banner / composer action opens it in the SAME user gesture, the
  // picked slip then opens the price composer and the AI parse starts by
  // itself (no second tap).
  const feedReceiptRef = useRef<HTMLInputElement | null>(null)
  const [receiptModalOpen, setReceiptModalOpen] = useState(false)
  const [receiptPrefill, setReceiptPrefill] = useState<CreatePricePostPrefill | null>(null)
  // v226: sort chips removed from the UI - the feed is always 'recent',
  // which is what the header pills used to default to anyway.
  const [sort] = useState<SortMode>('recent')
  const [openCommentsFor, setOpenCommentsFor] = useState<Set<string>>(new Set())
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [submittingCommentFor, setSubmittingCommentFor] = useState<string | null>(null)
  const [likingId, setLikingId] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [sharingId, setSharingId] = useState<string | null>(null)
  // Inline edit state - one post at a time, Facebook-style
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [editSaving, setEditSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // Flash highlight for deep-linked posts
  const [flashId, setFlashId] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const fetchPosts = useCallback(async (mode: SortMode) => {
    setLoading(true)
    try {
      const firstLimit = highlightPostId ? 40 : 10
      const qs = mode === 'saved' ? `?limit=${firstLimit}&saved=1` : `?limit=${firstLimit}`
      const res = await fetch(`/api/posts${qs}`)
      const data = await res.json()
      setPosts(data.posts || [])
      setHasMore(Boolean(data.hasMore))
      setNextOffset(Number(data.nextOffset) || (data.posts || []).length)
    } catch {
      setPosts([])
      setHasMore(false)
      setNextOffset(0)
    } finally {
      setLoading(false)
    }
    // highlightPostId only widens the FIRST page - kept out of deps so a
    // normal refetch (publish, sort change) does not re-trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    try {
      const qs = sort === 'saved'
        ? `?limit=10&offset=${nextOffset}&saved=1`
        : `?limit=10&offset=${nextOffset}`
      const res = await fetch(`/api/posts${qs}`)
      const data = await res.json()
      const incoming: Post[] = data.posts || []
      if (incoming.length) setPosts((prev) => [...prev, ...incoming])
      setHasMore(Boolean(data.hasMore) && incoming.length > 0)
      setNextOffset(Number(data.nextOffset) || nextOffset + incoming.length)
    } catch {
      setHasMore(false)
    } finally {
      setLoadingMore(false)
    }
  }, [sort, hasMore, loadingMore, nextOffset])

  // v251 sentinel: when the end-of-list marker scrolls near the viewport
  // (600px early), the next 10 posts are fetched and appended.
  useEffect(() => {
    const el = sentinelRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) void loadMore() },
      { rootMargin: '600px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [loadMore])

  useEffect(() => {
    fetchPosts(sort)
  }, [sort, fetchPosts])

  // Deep link: ?community=<postId> — once posts are in, scroll to the post
  // and flash it so the recipient of a shared link sees exactly which post
  // was meant. Runs for any sort mode where the post exists in the list.
  useEffect(() => {
    if (!highlightPostId || loading) return
    const el = document.querySelector(`[data-post-id="${highlightPostId}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setFlashId(highlightPostId)
      const t = setTimeout(() => {
        setFlashId(null)
        onHighlightDone?.()
      }, 2600)
      return () => clearTimeout(t)
    }
    // Post not in the current list (e.g. Saved filter) — clear anyway.
    onHighlightDone?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightPostId, loading])

  // Merge seed posts with real posts (seeds first, then real posts by sort).
  // v267: the sample RECEIPT posts lead the seeds - the feed is the receipt
  // place and the samples show what a receipt post looks like. Seeds never
  // appear in the Saved filter - they cannot be bookmarked.
  const allSeeds = [...SEED_RECEIPT_POSTS, ...SEED_POSTS]
  const allPosts = sort === 'saved' ? posts : [...allSeeds, ...posts]
  const sortedPosts = sort === 'top'
    ? [...allPosts].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
    : allPosts

  // v254: guests (me === null now that the landing gate is gone, or the
  // legacy guest viewer) can browse everything but cannot act.
  const isGuest = !me || me.id === 'guest'

  const handleUpload = async (file: File) => {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Upload failed')
      }
      const data = await res.json()
      setImageUrl(data.url)
    } catch (e) {
      toast({ title: 'Upload failed', description: (e as Error).message, variant: 'destructive' })
    } finally {
      setUploading(false)
    }
  }

  // v266: guests can browse the feed but cannot post receipts - the sign-up
  // nudge fires the SAME auth event the composer's Post button uses, so the
  // landing auth window opens exactly like it does for community posts.
  const openReceiptComposer = (file: File | null) => {
    if (isGuest) {
      toast({ title: 'Sign up to post', description: 'Create a free account to post with a receipt. It takes 10 seconds.', variant: 'destructive' })
      window.dispatchEvent(new CustomEvent('circub:auth-expired'))
      return
    }
    setReceiptPrefill(file ? { receiptFile: file } : null)
    setReceiptModalOpen(true)
  }

  const handlePost = async () => {
    if (isGuest) {
      toast({ title: 'Sign up to post', description: 'Create a free account to join the conversation.', variant: 'destructive' })
      window.dispatchEvent(new CustomEvent('circub:auth-expired'))
      return
    }
    if (!draft.trim() && !imageUrl) {
      toast({ title: 'Empty post', description: 'Write something or attach an image.', variant: 'destructive' })
      return
    }
    setPosting(true)
    try {
      const res = await authFetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft, imageUrl }),
      })
      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Failed to post')
      }
      const data = await res.json()
      setPosts((prev) => [data.post, ...prev])
      setDraft('')
      setImageUrl('')
      toast({ title: 'Posted to the community feed' })
    } catch (e) {
      toast({ title: 'Post failed', description: (e as Error).message, variant: 'destructive' })
    } finally {
      setPosting(false)
    }
  }

  const handleLike = async (postId: string) => {
    // Seed posts can't be liked via the API — just toggle locally
    if (postId.startsWith('seed-')) {
      setPosts((prev) => {
        // seed posts live in the seed arrays, not in `posts` state; toggle
        // in a local-likes map by mutating the seed array reference.
        const seed = allSeeds.find((p) => p.id === postId)
        if (seed) {
          const already = seed.likes.some((l) => l.userId === me?.id)
          seed.likes = already ? seed.likes.filter((l) => l.userId !== me!.id) : [...seed.likes, { id: 'me', userId: me!.id }]
        }
        return [...prev]
      })
      return
    }
    if (isGuest) {
      window.dispatchEvent(new CustomEvent('circub:auth-expired'))
      return
    }
    setLikingId(postId)
    try {
      const res = await authFetch(`/api/posts/${postId}/like`, { method: 'POST' })
      if (!res.ok) return
      const data = await res.json()
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes: data.liked ? [...p.likes, { id: 'me', userId: me!.id }] : p.likes.filter((l) => l.userId !== me!.id) } : p))
    } catch {
      /* ignore */
    } finally {
      setLikingId(null)
    }
  }

  const handleComment = async (postId: string) => {
    const text = (commentDrafts[postId] || '').trim()
    if (!text) return
    // Seed posts can't receive real comments via API — add locally
    if (postId.startsWith('seed-')) {
      const seed = allSeeds.find((p) => p.id === postId)
      if (seed) {
        seed.comments = [...seed.comments, {
          id: `local-${Date.now()}`,
          content: text,
          authorId: me?.id || 'guest',
          author: { id: me?.id || 'guest', name: me?.name || 'You', avatarColor: 'teal', headline: me?.headline || null },
          createdAt: new Date().toISOString(),
        } as Comment]
      }
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
      setPosts((prev) => [...prev])
      return
    }
    if (isGuest) {
      window.dispatchEvent(new CustomEvent('circub:auth-expired'))
      return
    }
    setSubmittingCommentFor(postId)
    try {
      const res = await authFetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      })
      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Failed')
      }
      const data = await res.json()
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...p.comments, data.comment] } : p))
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
    } catch (e) {
      toast({ title: 'Comment failed', description: (e as Error).message, variant: 'destructive' })
    } finally {
      setSubmittingCommentFor(null)
    }
  }

  const toggleComments = (postId: string) => {
    setOpenCommentsFor((prev) => {
      const next = new Set(prev)
      if (next.has(postId)) next.delete(postId)
      else next.add(postId)
      return next
    })
  }

  // Share: hand out a deep link (?community=<id>). Whoever opens it lands
  // on the community feed with THIS post flashed - even when logged out the
  // link still shows the feed (sign-in prompt comes first, the tab after).
  const handleShare = async (post: Post) => {
    if (post.id.startsWith('seed-')) return
    setSharingId(post.id)
    try {
      const url = `${window.location.origin}/?community=${post.id}`
      const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> }
      if (typeof nav.share === 'function') {
        try {
          await nav.share({ title: 'Mudayi community post', text: post.content.slice(0, 120), url })
          return
        } catch (err) {
          // User cancelled the native sheet - not an error, just stop here.
          if ((err as any)?.name === 'AbortError') return
          // Otherwise fall through to clipboard.
        }
      }
      await navigator.clipboard.writeText(url)
      toast({ title: 'Link copied', description: 'Paste it anywhere to share this post.' })
    } catch {
      toast({ title: 'Could not share', description: 'Copy the link from the address bar instead.', variant: 'destructive' })
    } finally {
      setSharingId(null)
    }
  }

  // Save (bookmark): toggles PostSave; the Saved filter reads the same rows.
  const handleSave = async (postId: string) => {
    if (isGuest) {
      window.dispatchEvent(new CustomEvent('circub:auth-expired'))
      return
    }
    setSavingId(postId)
    try {
      const res = await authFetch(`/api/posts/${postId}/save`, { method: 'POST' })
      if (!res.ok) return
      const data = await res.json()
      setPosts((prev) => prev.map((p) => p.id === postId ? {
        ...p,
        saves: data.saved
          ? [...(p.saves || []), { id: 'me', userId: me!.id }]
          : (p.saves || []).filter((s) => s.userId !== me!.id),
      } : p))
      toast({ title: data.saved ? 'Saved' : 'Removed from saved' })
    } catch {
      /* ignore */
    } finally {
      setSavingId(null)
    }
  }

  // Edit own post inline (PATCH /api/posts/[id] - author-checked server-side)
  const startEdit = (post: Post) => {
    setEditingId(post.id)
    setEditDraft(post.content)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditDraft('')
  }

  const saveEdit = async (postId: string) => {
    const content = editDraft.trim()
    if (!content) return
    setEditSaving(true)
    try {
      const res = await authFetch(`/api/posts/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Failed to save')
      }
      const data = await res.json()
      setPosts((prev) => prev.map((p) => p.id === postId ? data.post : p))
      setEditingId(null)
      setEditDraft('')
      toast({ title: 'Post updated' })
    } catch (e) {
      toast({ title: 'Update failed', description: (e as Error).message, variant: 'destructive' })
    } finally {
      setEditSaving(false)
    }
  }

  // Delete own post (DELETE /api/posts/[id] - author-checked server-side)
  const handleDelete = async (postId: string) => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    setDeletingId(postId)
    try {
      const res = await authFetch(`/api/posts/${postId}`, { method: 'DELETE' })
      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Failed to delete')
      }
      setPosts((prev) => prev.filter((p) => p.id !== postId))
      toast({ title: 'Post deleted' })
    } catch (e) {
      toast({ title: 'Delete failed', description: (e as Error).message, variant: 'destructive' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4 w-full min-w-0 flex-1" data-testid="community-root">
      {/* v226: no tab header block - the composer is the first thing on
          screen, exactly like a real timeline. Facebook-style centered
          post column - the full tab width is available on every screen;
          posts stay a readable 680px. */}
      <div className="max-w-[680px] mx-auto space-y-3 pb-4">
        {/* v266 THE RECEIPT PLACE - the visible receipt posting entry at the
            top of the Feed tab (above the composer), same sky banner as the
            Local tab's v259 place. Whole card is tappable; the hidden picker
            below opens in the same gesture. */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            // v266 guests are gated BEFORE the picker - a native file dialog
            // is not the sign-up nudge (same auth event as the Post button).
            if (isGuest) {
              toast({ title: 'Sign up to post', description: 'Create a free account to post with a receipt. It takes 10 seconds.', variant: 'destructive' })
              window.dispatchEvent(new CustomEvent('circub:auth-expired'))
              return
            }
            feedReceiptRef.current?.click()
          }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') feedReceiptRef.current?.click() }}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 shadow-sm transition-colors hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:hover:bg-sky-500/20"
          data-testid="feed-tab-receipt-banner"
          title="Snap a receipt - the AI reads every item, price and date. You confirm, then post."
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 dark:bg-sky-500/20">
            <ReceiptText className="h-4 w-4 text-sky-700 dark:text-sky-300" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-foreground leading-tight">Post with a receipt</span>
            <span className="block text-xs text-muted-foreground leading-snug">Snap the slip - the AI reads every item, and your receipt posts right here in the feed.</span>
          </span>
          <span className="flex h-9 shrink-0 items-center rounded-lg bg-sky-600 px-3 text-xs font-bold text-white">Snap receipt</span>
        </div>

        {/* v266 the hidden receipt picker behind both Feed-tab receipt
            entries (the banner above and the composer action below). */}
        <input
          ref={feedReceiptRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif"
          data-testid="feed-tab-receipt-input"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) openReceiptComposer(f)
          }}
          className="hidden"
        />

        {/* Composer */}
        <div className="rounded-xl border border-border bg-card p-3 sm:p-4 shadow-sm" data-testid="community-composer">
          <div className="flex items-start gap-3">
            <Avatar className="w-10 h-10 border-2 border-accent shrink-0 overflow-hidden">
              {(me as any)?.profilePicture ? (
                <img loading="lazy" decoding="async" src={(me as any).profilePicture} alt={me?.name || 'You'} className="w-full h-full object-cover" />
              ) : (
                <AvatarFallback className="bg-primary/15 text-primary font-semibold">
                  {me?.name?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1 min-w-0">
              <Textarea
                placeholder={`What's on your mind, ${me?.name?.split(' ')[0] || '...'}?`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="min-h-[72px] resize-y bg-background border-border text-[15px]"
                data-testid="community-composer-input"
              />
              {imageUrl && (
                <div className="relative mt-2 rounded-lg overflow-hidden border border-border">
                  <img loading="lazy" decoding="async" src={imageUrl} alt="Preview" className="w-full max-h-48 object-cover" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-1.5 right-1.5 h-6 w-6 p-0 bg-white/90 hover:bg-white"
                    onClick={() => setImageUrl('')}
                    aria-label="Remove"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    ref={fileRef}
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUpload(f)
                      if (fileRef.current) fileRef.current.value = ''
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-accent text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5 text-primary" />}
                    <span className="hidden min-[380px]:inline">Photo</span>
                  </button>
                  {/* v266 Receipt action in the composer row - the second
                      entry to the same picker (the banner above is the
                      first). One tap opens the camera/gallery in the same
                      gesture; the slip then flows into the AI composer.
                      Guests are gated BEFORE the picker (a native file
                      dialog is not the sign-up nudge). */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isGuest) {
                        toast({ title: 'Sign up to post', description: 'Create a free account to post with a receipt. It takes 10 seconds.', variant: 'destructive' })
                        window.dispatchEvent(new CustomEvent('circub:auth-expired'))
                        return
                      }
                      feedReceiptRef.current?.click()
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-accent text-xs text-muted-foreground hover:text-sky-600 transition-colors"
                    data-testid="feed-tab-receipt-open"
                    title="Post with a receipt - the AI reads every line item, the merchant, the date and the currency off the photo; you review, then post"
                  >
                    <ReceiptText className="w-3.5 h-3.5 text-sky-600" />
                    <span className="hidden min-[380px]:inline">Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft((c) => c + ' 😊')}
                    className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-accent text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Smile className="w-3.5 h-3.5 text-amber-500" />}
                    <span className="hidden min-[380px]:inline">Emoji</span>
                  </button>
                </div>
                <Button
                  onClick={handlePost}
                  disabled={posting || uploading || (!draft.trim() && !imageUrl)}
                  size="sm"
                  className="bg-primary hover:bg-primary/90 gap-1.5"
                  data-testid="community-post-btn"
                >
                  {posting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Posting...</> : <><Send className="w-3.5 h-3.5" /> Post</>}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Posts */}
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground bg-card rounded-xl border border-border">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Loading posts...</span>
          </div>
        ) : sortedPosts.length === 0 ? (
          <div className="py-12 text-center px-6 bg-card rounded-xl border border-border">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent mb-3">
              <Search className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">No posts yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
              Share a tip or question to start the conversation.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {sortedPosts.map((post) => {
              const liked = me ? post.likes.some((l) => l.userId === me.id) : false
              const saved = me ? (post.saves || []).some((s) => s.userId === me.id) : false
              const showComments = openCommentsFor.has(post.id)
              const isSeed = post.id.startsWith('seed-')
              // Only the poster can edit/delete their own post - checked
              // again server-side on every PATCH/DELETE.
              const isOwn = !isSeed && !!me && !isGuest && post.authorId === me.id
              const isEditing = editingId === post.id
              return (
                <li
                  key={post.id}
                  data-post-id={post.id}
                  className={cn(
                    'rounded-xl border border-border bg-card p-4 shadow-sm transition-all',
                    flashId === post.id && 'ring-2 ring-primary shadow-lg'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10 border border-accent shrink-0 overflow-hidden">
                      {(post.author as any).profilePicture ? (
                        <img loading="lazy" decoding="async" src={(post.author as any).profilePicture} alt={post.author.name} className="w-full h-full object-cover" />
                      ) : (
                        <AvatarFallback className="bg-primary/15 text-primary text-sm font-semibold">
                          {post.author.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[13px] flex-wrap">
                            <span className="font-semibold text-foreground">{post.author.name}</span>
                            {post.author.headline && (
                              <>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-muted-foreground truncate">{post.author.headline}</span>
                              </>
                            )}
                            {(post.author as any).location && (
                              <>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-muted-foreground truncate">{(post.author as any).location}</span>
                              </>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{timeAgo(post.createdAt)}{!isSeed && (post as any).updatedAt && isOwn ? ' · edited' : ''}</p>
                        </div>
                        {/* Author-only Edit / Delete (visible, one tap each) */}
                        {isOwn && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              onClick={() => (isEditing ? cancelEdit() : startEdit(post))}
                              data-testid="community-edit-btn"
                              aria-label="Edit post"
                              title="Edit post"
                              className={cn(
                                'p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors',
                                isEditing && 'bg-accent text-foreground'
                              )}
                            >
                              {isEditing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              disabled={deletingId === post.id}
                              data-testid="community-delete-btn"
                              aria-label="Delete post"
                              title="Delete post"
                              className="p-1.5 rounded-md text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
                            >
                              {deletingId === post.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2">
                          <Textarea
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            className="min-h-[96px] resize-y bg-background border-border text-[15px]"
                            data-testid="community-edit-input"
                            autoFocus
                          />
                          <div className="mt-2 flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={cancelEdit} data-testid="community-cancel-edit">
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => saveEdit(post.id)}
                              disabled={editSaving || !editDraft.trim() || editDraft.trim() === post.content}
                              className="bg-primary hover:bg-primary/90 gap-1.5"
                              data-testid="community-save-changes"
                            >
                              {editSaving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</> : <><Send className="w-3.5 h-3.5" /> Save changes</>}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-1.5 text-[15px] text-foreground whitespace-pre-wrap break-words leading-relaxed">
                            {post.content}
                          </p>
                          {post.imageUrl && (
                            <div className="mt-2 rounded-lg overflow-hidden border border-border">
                              <img loading="lazy" decoding="async" src={post.imageUrl} alt="" className="w-full max-h-96 object-cover" />
                            </div>
                          )}
                        </>
                      )}

                      {/* Like / Comment / Share / Save — full-width Facebook-style action bar.
                          v281: min-w-0 + truncate on every button - with real prod data the
                          like/comment count suffixes ("Like · 12") push the bar's min-content
                          past the 320px viewport and the last button (Save) overflowed the
                          document by 8px (prod P6 catch; local seed data has no counts so
                          the local probes never saw it). flex-1 + min-w-0 lets flex shrink
                          every button to an equal share; truncate ellipsizes the label. */}
                      <div className="mt-3 flex items-center gap-1 border-t border-border pt-2">
                        <button
                          onClick={() => handleLike(post.id)}
                          disabled={likingId === post.id}
                          className={cn(
                            'flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors hover:bg-accent',
                            liked ? 'text-rose-500' : 'text-muted-foreground hover:text-rose-500'
                          )}
                        >
                          <Heart className={cn('w-4 h-4 shrink-0', liked && 'fill-current')} />
                          <span className="truncate">Like{post.likes?.length ? ` · ${post.likes.length}` : ''}</span>
                        </button>
                        <button
                          onClick={() => toggleComments(post.id)}
                          className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                        >
                          <MessageSquare className="w-4 h-4 shrink-0" />
                          <span className="truncate">Comment{post.comments?.length ? ` · ${post.comments.length}` : ''}</span>
                        </button>
                        {!isSeed && (
                          <button
                            onClick={() => handleShare(post)}
                            disabled={sharingId === post.id}
                            data-testid="community-share-btn"
                            className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                          >
                            {sharingId === post.id ? <Loader2 className="w-4 h-4 shrink-0 animate-spin" /> : <Share2 className="w-4 h-4 shrink-0" />}
                            <span className="truncate">Share</span>
                          </button>
                        )}
                        {!isSeed && (
                          <button
                            onClick={() => handleSave(post.id)}
                            disabled={savingId === post.id}
                            data-testid="community-save-btn"
                            aria-label={saved ? 'Unsave post' : 'Save post'}
                            className={cn(
                              'flex min-w-0 flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors hover:bg-accent',
                              saved ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                            )}
                          >
                            <Bookmark className={cn('w-4 h-4 shrink-0', saved && 'fill-current')} />
                            <span className="truncate">{saved ? 'Saved' : 'Save'}</span>
                          </button>
                        )}
                      </div>

                      {showComments && (
                        <div className="mt-2 space-y-2 pl-2 border-l-2 border-accent">
                          {post.comments?.map((c: Comment) => (
                            <div key={c.id} className="flex items-start gap-2">
                              <Avatar className="w-6 h-6 border border-accent shrink-0 overflow-hidden">
                                {(c.author as any).profilePicture ? (
                                  <img loading="lazy" decoding="async" src={(c.author as any).profilePicture} alt={c.author.name} className="w-full h-full object-cover" />
                                ) : (
                                  <AvatarFallback className="bg-primary/15 text-primary text-[9px] font-semibold">
                                    {c.author.name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <div className="flex-1 min-w-0 bg-accent/40 rounded-lg px-2.5 py-1.5">
                                <div className="flex items-center gap-1 text-[11px]">
                                  <span className="font-semibold text-foreground">{c.author.name}</span>
                                  <span className="text-muted-foreground">· {timeAgo(c.createdAt)}</span>
                                </div>
                                <p className="text-xs text-foreground mt-0.5 whitespace-pre-wrap break-words">{c.content}</p>
                              </div>
                            </div>
                          ))}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault()
                                  handleComment(post.id)
                                }
                              }}
                              className="flex-1 h-8 px-2.5 text-xs rounded-full bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <button
                              onClick={() => handleComment(post.id)}
                              disabled={submittingCommentFor === post.id || !(commentDrafts[post.id] || '').trim()}
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 hover:bg-primary/90 transition-colors"
                              aria-label="Send comment"
                            >
                              {submittingCommentFor === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
            {hasMore && (
              <li ref={sentinelRef} className="py-4 text-center" data-testid="community-load-more">
                {loadingMore ? (
                  <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading more...
                  </span>
                ) : (
                  <button
                    onClick={() => void loadMore()}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Load more posts
                  </button>
                )}
              </li>
            )}
          </ul>
        )}
      </div>

      {/* v266/v267 the SAME price composer the Local tab uses - opened with
          the picked receipt slip (the AI parse starts by itself). v267: the
          publish lands IN THE FEED - destination="feed" turns the reviewed
          slip into ONE community post (itemized lines + the receipt photo)
          instead of local price rows, and onCreated refetches so the new
          receipt post appears without a reload. */}
      <Suspense fallback={null}>
        <CreatePricePostModal
          open={receiptModalOpen}
          onOpenChange={setReceiptModalOpen}
          onCreated={() => { setReceiptPrefill(null); fetchPosts(sort) }}
          prefill={receiptPrefill}
          destination="feed"
        />
      </Suspense>
    </div>
  )
}
