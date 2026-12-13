// ============================================================================
// v280 DIAGNOSTICS - safe, boolean-only production health report.
//
// Context: the Vercel project was renamed circubAwd -> mudayi. Right after
// that, EVERY database touch on prod started failing instantly (sign-ups,
// Google sign-in's post-OAuth account lookup/auto-create, feeds) while the
// OAuth handshake itself stayed healthy. The register endpoint logs the real
// Prisma error only to the server console (owner-only view), so this endpoint
// distinguishes "env var missing" from "env present but DB unreachable"
// WITHOUT leaking anything: presence booleans, a Prisma error CODE, no values.
// ============================================================================
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { APP_VERSION } from '@/lib/app-version'

export const dynamic = 'force-dynamic'

export async function GET() {
  let dbOk = false
  let dbCode = ''
  try {
    await db.$queryRaw`SELECT 1`
    dbOk = true
  } catch (e) {
    const err = e as { code?: string; name?: string }
    dbCode = String(err?.code || err?.name || 'unknown').slice(0, 24)
  }

  return NextResponse.json(
    {
      version: APP_VERSION,
      time: new Date().toISOString(),
      env: {
        DATABASE_URL: Boolean(process.env.DATABASE_URL),
        SESSION_SECRET: Boolean(process.env.SESSION_SECRET),
        NEXTAUTH_URL: Boolean(process.env.NEXTAUTH_URL),
        GOOGLE_CLIENT_ID: Boolean(process.env.GOOGLE_CLIENT_ID),
        GOOGLE_CLIENT_SECRET: Boolean(process.env.GOOGLE_CLIENT_SECRET),
      },
      db: {
        ok: dbOk,
        code: dbCode, // '' when ok; e.g. P1001 = can't reach database
      },
    },
    // never cache a health snapshot
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
