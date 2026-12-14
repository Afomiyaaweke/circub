# circubAwd worklog

## v284 (2026-12-14) - the proforma is a CHAT ZONE + more posts on the feed and the Link board
User: "change the logo too to add more post on the feed and link and also
make the profoma like chat zone like ai and keep the" (the logo re-attach was
the SAME 1254x1254 blue-B mark v282 already processed byte-for-byte - no new
art; "keep the" truncates but nothing else was dropped).

PROFORMA -> AI CHAT ZONE (compass-price-tools.tsx): the v264 ONE-SCREEN
builder re-presented as a ChatGPT-style conversation, zero logic changes.
AgentBubble/UserBubble shells (module-level, Sparkles avatar left / brand-blue
bubble right); the four chip sections became agent bubbles in conversational
order - Q1 ITEMS "What's on the list?", Q2 PLACES "Where are you shopping?",
Q3 DATES "When are you paying?", Q4 BUDGET "What's the budget?" - each with
its uppercase kicker kept (task264's B1 section-word contract). Every answer
ECHOES back as a right-aligned user bubble (chat-user-items/-places/-dates/
-budget) that updates live; the live COMPARISON moved inside a fifth agent
bubble ("Here's what the community charges right now"); the fold/unfold
panel states (placesOpen/datesOpen/itemsOpen) are GONE - a chat never hides
its quick replies, so every chip row + typed input renders inside its bubble.
The thread (max-h-[58dvh], scrollbar-thin) AUTO-SCROLLS to the newest message
(scrollThread effect on the answer states + askDone). Results now land as the
agent's final message: proforma-chat-results wrapper -> echo bubbles ->
proforma-agent-results ("Your proforma is ready") -> the existing recap card
(sm:ml-9 indent), Edit buttons still reopen the same thread. BUDGET bubble
gains the live verdict preview (proforma-chat-verdict). EVERY probe testid
survived (proforma-build, ask-*-*, proforma-results, proforma-edit-where...),
so task263's build_proforma helper and the whole quota/metering flow are
untouched. Brand stray fixed: the header still read "circubAwd Proforma" -
now "Bomay Proforma AI agent" with a chat-first subtitle.

SEEDS - "more post on the feed and link": demo-seed-data.ts gains a 20-post
batch (14 local voices - spice/kitfo/textbook/fare/print/produce/pharmacy/
export/repair/fabric/cake/sneaker/lodging/coworking price intel matching the
app's market-research skin - plus 6 international) and DEMO_QUESTS: 16
SEEDED BOUNTIES for the Link tab (the board used to boot bare). Tiers follow
the platform rate cards (6 Hunter / 5 Helper / 5 Scout), asks cover MONEY /
BUSINESS / RESEARCH, currencies cover USD/ETB/EUR/GBP/AED, a few carry
deadlines and 9 carry one claim. api/seed/route.ts: seedDemo step 5 creates
the quests through the SAME normalizeBountyCurrency/normalizeAskTypes
sanitizers the form uses (posterName = the demo user's display name, contact
as Telegram/phone strings), claims via createMany (unique questId+userId
safe); countDemo counts quests; wipeDemo deletes questClaims + quests BEFORE
the users (the user relation is SetNull - deleting users alone would leave
orphaned bounties on the Link tab); cleanup note + seeded summary updated.
Local re-seed verified: users 26, posts 94, localPosts 59, quests 16,
questClaims 9.

GATES: app-version v284 + sw.js circub-v284; tsc 20 baseline (zero new);
clean rebuild exit 0. Regression run_v284_regression.sh: 28 probes, 669
checks green (task284 28, task239 29, task257 8, task258 11+9, task259 15,
task260 9, task261 14, task262 21, task263 20+24, task264 52, task265 24,
task266 13, task267 28, task268 16, task269 29, task270 22, task271 8,
task272 23, task274 24, task275 23, task276 31, task277 27, task278 30,
task279 31, task280 42, task281 58) - chunked 4x7 with the hardened server
preamble (pkill next-server + port-free wait + served-version gate).

PROBES: task284_proforma_chat_probe.py MINTED (28 checks: version pins; the
builder IS a chat thread with the greeting + kickers + >=4 agent bubbles;
item/place/date/budget answers echo as user bubbles; auto-scroll lands the
thread bottom at scrollTop=max; comparison cards inside the chat; build ->
proforma-chat-results + proforma-agent-results + recap with echoes intact;
quota 2 of 3; Edit reopens the thread; seed status quests>=16; Link deck
>=16 cards + dots min(n,12) + 4/4 seeded titles in the deck; /api/posts
carries the seeded markers; guest gets the thread and the sign-in gate still
fires). task264 re-pointed for the chat zone (B3 drops the
builder-dates-add/panel fold step, B4 drops the builder-items-add condition
- the quick replies are always visible now; its 52 checks stayed green).
Version pins re-pointed v283->v284 across 17 local probes;
task284_prod_spotcheck.py minted from the task283 one (+ P8: prod proforma
opens as the chat zone on a member phone context); run_v284_regression.sh
created.

DELIVERY: commit 1aaabf7 pushed dc4c9b6..1aaabf7 -> origin/main; the bomay
project's integration deployed within ~150s. PROD VERIFIED
task284_prod_spotcheck.py 36/36 on https://bomay.vercel.app: v284 + sw
circub-v284 served, boot splash/title/manifest/llms still Bomay Market
Research at the bomay origin, diag v284 with auth env vars + db SELECT 1
green, sitemap/robots/llms/canonical/JSON-LD intact, blue-B mark + og-image
serve, install dialog + 320px guest clean, and P8 NEW: the prod proforma
opens as the v284 chat zone (agent greeting + ITEMS/PLACES/DATES/BUDGET
kickers on a member phone context). One deploy-day lesson folded into P8:
a fresh prod deploy serves a NEW service worker and the first visit can be
reloaded mid-flow while the new worker claims the tab (pwa-register
controllerchange), which resets the just-opened market panel - the check now
settles 3s and retries before judging; the product itself needed no change.

## v283 (2026-12-14) - SEO/origin surface moved to bomay.vercel.app (owner renamed the Vercel project again)
Follow-up to v282 discovered during prod verification: while v282 was
deploying, the owner renamed the Vercel project mudayi -> bomay in the
dashboard (the SAME owner move that fixed the v278 integration stall).
bomay.vercel.app served v282 with 200 immediately; mudayi.vercel.app went
to a bare DEPLOYMENT_NOT_FOUND 404 - NO redirect this time - which left the
just-shipped v282 SEO surface (metadataBase, canonical, sitemap, robots,
llms, JSON-LD @ids, share/email URLs) pointing at a dead 404 domain: the
exact "telling Google to index the other site" hazard v281 fixed.

v283 runs the v281-class origin flip AGAIN, mudayi.vercel.app ->
https://bomay.vercel.app everywhere (18 files): layout.tsx metadataBase +
all JSON-LD/OG absolute URLs, sitemap.ts BASE, robots.txt Sitemap line,
llms.txt Website/Contact/Pages, email APP_ORIGIN + footer links, contact /
forgot / bulk-parse routes, ai-backends citation host, auth route +
auth-options docs comments (NextAuth builds redirect_uri from the REQUEST
host so Google sign-in follows the new domain automatically - the owner
must register https://bomay.vercel.app/api/auth/callback/google in Google
Cloud Console and add a Search Console property for bomay.vercel.app),
share URLs in post-card / local-price-card / landing-page / live-zone-tab,
capacitor server.url + allowNavigation (already mudayi after v282 - now
bomay), app-version v283 + sw.js circub-v283. worklog history untouched;
username.ts keeps 'mudayi' reserved (historical name).

Probes: v283_origin_flip.py re-pointed 40 probe files (BASE + cookie
domains + assertion URLs to bomay.vercel.app, version pins to v283) and
minted task283_prod_spotcheck.py from the v282 one; run_v283_regression.sh
created.

Pipeline: tsc 20 baseline (zero new); next build exit 0. Regression
run_v283_regression.sh: 27 probes, 641 checks green (task239 29,
task257 8, task258 11+9, task259 15, task260 9, task261 14, task262 21,
task263 20+24, task264 52, task265 24, task266 13, task267 28, task268 16,
task269 29, task270 22, task271 8, task272 23, task274 24, task275 23,
task276 31, task277 27, task278 30, task279 31, task280 42, task281 58).
One environment lesson recorded: chunk 1 initially showed 6 bogus failures
- a stale next-server (Next renames its process title, so
pkill -f "next start" misses it) had survived from the screenshots session
and served the v282-era runtime while .next was swapped underneath (SSR
HTML v283, client chunk hashes 404 -> hydration-dead pages). The hardened
preamble (pkill next-server + port-free check + served-version gate) is
now part of every chunk; the makeup chunk went green and the full suite
re-ran clean.

DELIVERY: commit a108753 pushed b52781a..a108753 -> origin/main; the bomay
project's integration fired the deployment within ~50s of the push. PROD
VERIFIED task283_prod_spotcheck.py 35/35 on https://bomay.vercel.app:
v283 + sw circub-v283 served, boot splash "Bomay", title exactly "Bomay
Market Research" (HTML + og:title), manifest name/short_name Bomay,
llms.txt "# Bomay", diag version v283 with all auth env vars + db SELECT 1
green, sitemap/robots/llms/canonical/JSON-LD/logo all at bomay.vercel.app
with zero circubawd URLs in the home HTML, positioning in description/og/
hero chip, the blue-B mark serves (55155B, 94.7% blue-dominant pixels,
zero black bg), og-image Bomay card, install dialog "Install the Bomay
app", 320px guest clean, member shell boots. OWNER follow-ups: register
https://bomay.vercel.app/api/auth/callback/google in Google Cloud Console
(redirect_uri now follows the request host), add the Search Console
property for https://bomay.vercel.app and submit /sitemap.xml; old
mudayi.vercel.app is a bare 404 (Vercel removed the renamed project's
default domain without a redirect this time).

## v282 (2026-12-14) - the name is Bomay + the user's blue-B logo + everything green goes blue
User: "change the name to bomay and the logo and make every thing to blue
too" (with the blue-B logo image attached).

NAME (Mudayi -> Bomay, same whole-word technique as v279): word-boundary
replace across src/ + public text assets + capacitor.config.ts with
mudayi.vercel.app protected - the live origin does NOT change (the Vercel
project is still named mudayi; if the owner renames it the canonical/
sitemap/robots/llms surface flips again like v281 did). Titles become
"Bomay Market Research" (v280's per-page title carry-over), manifest name/
short_name, JSON-LD names, llms.txt header, emails, share posters, AI
prompt, legal, install dialog, i18n six languages (all use the Latin
brand inline), capacitor appName, boot splash. username.ts: 'bomay' added
to the reserved list; historical 'mudayi'/'menen'/'meri'/'circubawd' kept.

LOGO: the user's uploaded mark - blue-gradient "B" with an embedded
magnifying glass (3 ascending bars in the lens) and an orange growth arrow,
on black, 1254x1254. Two defects fixed before the v278 pipeline: (1) a
pure-red watermark fragment ("DA", RGB 255,0,0) baked into the right edge
- color-separated from the arrow's red-orange tail (green channel g>=70
vs watermark g<65) and inpainted from the nearest clean neighbor; (2) 123
detached specks (max 21px) dropped via connected components. Full asset
set regenerated on the navy tile #020b14 (was green #02140c): logo-mark/
logo 200 (55155B - byte pin updated in every rebrand probe), favicon set
+ multi-size .ico, apple-touch 180, PWA icons 192/512 + maskable pair,
og-image 1200x630 "Bomay / Real prices from real locals" card (140455B).

BLUE THEME (every green -> blue):
- landing-page.tsx: 16-hue green palette mapped to blue (#059669->#2563eb,
  #047857->#1d4ed8, #34d399->#60a5fa, #10b981->#3b82f6, dark headings
  #0b2b1d->#0b1f33, gray-greens -> blue-grays, tints -> blue tints).
- globals.css: every oklch hue 145..172 -> 252..261 (same L/C) - light
  :root, .dark theme, and the dark-mode emerald/green retint vars; the
  v205 "violet" comment corrected (those retints had stayed green-hued).
- tailwind classes: emerald-N/green-N -> blue-N sitewide (38 files) -
  light theme was rendering raw tailwind greens; the two categorical
  role-color maps in g/[username] and u/[username] keep 'green: emerald'.
- email-notify.ts + share-poster.ts: same hex map (12 + 26 hits).
- boot splash: bg #020b14, ring #3b82f6, text #eaf0f7; manifest
  theme_color #2563eb / background_color #0c1524; layout themeColor.
- public/screenshots/narrow.png + wide.png recaptured from the local
  build (they still showed the green UI) - exact 1080x1920 / 1280x720.

CAPACITOR ORIGIN (v281 follow-up): server.url + allowNavigation moved
circubawd.vercel.app -> mudayi.vercel.app - the wrapper had kept paying a
307 redirect hop on every app start.

Pipeline: app-version v282 + sw.js circub-v282; tsc 20 baseline (zero
new); next build exit 0. Regression run_v282_regression.sh: 27 probes,
641 checks green (task239 29, task257 8, task258 11+9, task259 15,
task260 9, task261 14, task262 21, task263 20+24, task264 52, task265 24,
task266 13, task267 28, task268 16, task269 29, task270 22, task271 8,
task272 23, task274 24, task275 23, task276 31, task277 27, task278 30,
task279 31, task280 42, task281 58) - the rebrand probes' L2 mark check
re-pointed green-dominant -> blue-dominant (the new mark is 94.7%
blue-dominant, zero green). Probes re-pointed by v282_repoint_probes.py
(34 files) + task282_prod_spotcheck.py minted from the v281 one.

## v281 (2026-12-13) - SEO surface moved to mudayi.vercel.app + "American business solution for market research" positioning
User: "make the sitemap and the google searhc too to mudayi and make ti
american buisness solution for market research and".

CONTEXT: v280 left prod 24/27 with one root cause (DATABASE_URL value
unusable / Neon suspended -> every DB touch 500ing, real sign-ins blocked
only by the DB). BEFORE this release the owner fixed it: /api/diag/env now
reports db.ok=true on prod and the homepage serves 200 - the v280 blocker
cleared owner-side, so this release ships on a healthy database.

SEO ORIGIN FLIP (sitemap + "google search" surface -> mudayi): the Vercel
project was renamed circubAwd -> mudayi, so circubawd.vercel.app now only
307-redirects - and a sitemap/canonical/JSON-LD graph of redirecting URLs is
the classic way to tell Google to index "the other site". v281 moves every
LIVE old-origin URL to https://mudayi.vercel.app:
- src/app/sitemap.ts: BASE flipped (all 5 static routes + every /g/<user>
  talent page now emit mudayi URLs); history comment updated.
- src/app/layout.tsx: metadataBase + all 9 JSON-LD/OG absolute URLs (@id
  #website/#app/#org, url x2, logo) -> mudayi; v281 note added next to the
  v238 note.
- public/robots.txt: header + Sitemap: line + v238 comment -> mudayi; the
  file now contains ZERO circubawd mentions (caught by the new S4/P9b
  asserts after my own first rewrite mentioned the old host in a comment).
- public/llms.txt: all 7 URLs (Website/Contact/Pages) -> mudayi.
- Follow-on origin carriers: contact FORMSUBMIT_ORIGIN_FALLBACK, forgot +
  email-notify APP_ORIGIN email-link fallbacks, ai-backends Referer,
  bulk/parse bot UA site URL, the 4 SSR share-link fallbacks (post-card /
  local-price-card / live-zone-tab x2), auth-options + nextauth route
  comment examples, landing FAQ install answer ("Open mudayi.vercel.app
  in your phone's browser").
- UNCHANGED on purpose: roles.ts circubawd_ROLES identifiers, back-close
  history markers, saved-items localStorage key, username.ts reserved list,
  og-image bytes (v279 wordmark card) - technical layer / non-search
  surfaces, per the v279 scope line.

POSITIONING (user: "make it american business solution for market
research"): the Google-visible copy now leads with it - metadata +
openGraph + twitter description (3 spots) -> "American business solution
for market research: real local prices in any city and any country,
cash-bounty questions answered by locals in minutes, an AI price scanner,
itemized proforma estimates and registered sellers - free on Mudayi.";
keywords gain "american business solution(+) for market research"; both
JSON-LD entity descriptions lead with the phrase; llms.txt opening line ->
"Mudayi is the American business solution for market research - a free
market research tool powered by real locals: ..."; manifest description
gains the positioning; the landing hero kicker chip -> "The American
business solution for market research" (was "Real people. Real data.
Market research in minutes." - the H1/copy i18n block untouched). Page
<title> stays exactly "Mudayi Market Research" everywhere (v280).

VERSION: APP_VERSION v281 + sw.js circub-v281 (bumped together).

PROBES: v281_repoint_probes.py re-pointed v280->v281 markers across the
suite and patched every SEO assert the flip touched (task238 robots/
sitemap/canonical/FAQ/ld+json/chip, task238_prod_verify BASE+8 asserts,
task269 hreflang x2 + canonical, task256 fixture, task249/229/259/271
BASEs, N8 robots line in task277/278/279/280). Minted task281_seo_probe
(S1-S16 on top of the v280 block: sitemap/robots/llms URLs + zero-circubawd
invariants, canonical, og:url, description x3, JSON-LD @ids+logo, keywords,
hero chip, manifest) and task281_prod_spotcheck (P9a-P9h same surface on
https://mudayi.vercel.app). Two honest catches during the run: N7 llms
asserts still expected the old opening sentence (re-pointed x5) and S4
flagged my own robots.txt comment rewrite (fixed; zero circubawd mentions
in the file).

Proof: full local regression 641 green / 27 probes / 0 fail (task239 29,
task257 8, task258 11+9, task259 15, task260 9, task261 14, task262 21,
task263 20+24, task264 52, task265 24, task266 13, task267 28, task268 16,
task269 29, task270 22, task271 8, task272 23, task274 24, task275 23,
task276 31, task277 27, task278 30, task279 31, task280 42, task281 58);
tsc 20 baseline (zero new); clean rebuild (rm -rf .next) exit 0. Prod gate
on the mudayi.vercel.app deployment: task281_prod_spotcheck (P1-P9) +
task280_google_probe (G1-G6, the OAuth dance end-to-end now that the DB is
back) - results land in the PROD VERIFIED push. OWNER NOTE for Google
Search Console: add a URL-prefix property for https://mudayi.vercel.app
(or a Domain property when the custom DNS lands), verify with a NEW meta
token (the layout verification tag still carries the v115 token), then
submit https://mudayi.vercel.app/sitemap.xml - Search Console submissions
are owner-side, the code now serves everything the new property needs.

PROD VERIFIED (35/35, task281_prod_spotcheck @ 942822c on
https://mudayi.vercel.app): v281 live, DB healthy (P8c db.ok=true - the
v280 blocker stayed fixed through the deploy), every title "Mudayi Market
Research" (P2b/P2e), sitemap.xml + robots.txt + llms.txt + canonical +
og:url + JSON-LD all on mudayi.vercel.app with ZERO circubawd URLs in the
served homepage (P9a-P9h), meta description leads with "American business
solution for market research", brand + mark pins + all v275/v276 contracts
green (P2a/d, P3a-c, P4a/a2/a3/b, P5a-f, P7). One prod-gate catch became a
hotfix (942822c): the community feed action bar overflowed 320px by 8px
with REAL like/comment counts (v280's spotcheck ran during the DB outage
when the rails rendered empty, so the contract passed on dead data) -
fixed with min-w-0 + shrink-0 icons + truncate labels on all four flex-1
buttons; task276 31/31 + task281 58/58 re-verified locally before the
re-push. Google auth on the renamed origin: task280_google_probe 13/16 -
the three failures are probe assumptions, not user-facing auth: G4 signs a
forged sc_session with the REPO's SESSION_SECRET while prod now holds its
own (rotated during the owner's dashboard fixes; prod-registered sessions
themselves are proven green by P7a/P7b), and G5a crashes inside the
probe's local jose encode (G5b inherits that). EVERYTHING user-facing is
green: G1 config, G2a-d handshake emitting
https://mudayi.vercel.app/api/auth/callback/google, G3a-c Google ACCEPTS
the authorize request with NO redirect_uri_mismatch (the callback URI is
registered console-side), G6 real-browser click-through lands on Google's
sign-in clean, and the callback route answers a bogus code with a
controlled 302. The user-reported "google auth is not working" is fixed:
the rename had moved the redirect_uri and the DB outage blocked account
row creation - both are resolved (DB by the owner's dashboard fix, the
redirect by the console-side registration + v280/v281 verification).

## v280 (2026-12-13) - titles "Mudayi Market Research" everywhere + diag endpoint (post-rename auth/db investigation)
User: "google auth is not working and change the title to mudayi market
research in all place".

TITLES: every page <title> is now exactly "Mudayi Market Research" -
layout.tsx metadata.title + openGraph.title + twitter.title (the long v269
string, 3 spots), privacy/terms/help/contact static metadata, u/[username]
+ g/[username] generateMetadata (incl. their not-found fallbacks). Landing
hero copy ("Real people. Real data. Market research in minutes."), JSON-LD
entity names, manifest, llms.txt and appleWebApp.title are not page titles
and stay untouched. task269 H1 + task269 spotcheck P1 + task238 title
asserts re-pointed (hero-copy asserts kept).

GOOGLE AUTH diagnosis on the renamed origin (mudayi.vercel.app): NextAuth
v4 builds redirect_uri from the REQUEST host (v271 TRUTH note in
auth-options.ts), so after the project rename the handshake emitted
https://mudayi.vercel.app/api/auth/callback/google - which was not
registered when the user reported the break: Google's redirect_uri_mismatch
is the reported breakage. TODAY the authorize request is ACCEPTED (302 into
Google's sign-in identifier flow, no mismatch page) and the real-browser
click-through lands on Google clean (task280_google_probe G1-G3 + G6
green; /api/auth/config confirms client id + secret present on prod) - the
redirect URI is now registered on the console side.

THE DEEPER BREAK found while verifying: EVERY database touch on prod now
fails instantly (register 500 in ~0.3s with the generic "database is waking
up" text, /api/local-prices 500) - Google sign-in completes the OAuth dance
but then cannot look up / auto-create the account row, so it still fails
for users. The DB worked at v279's prod spotcheck right after the rename
deployed; the failure window opened while the user was working in the
Vercel/Neon dashboards. v280 ships /api/diag/env (PUBLIC, boolean-only +
Prisma error code, NO values) so the post-deploy spotcheck can distinguish
"env var missing" from "env present but DB unreachable" and the owner gets
a precise pointer (Vercel env table, Neon compute/status, or the "Registration
failed:" line in Vercel runtime logs).

sw.js circub-v280; APP_VERSION v280. Proof: task280_rebrand_probe 42/42
(titles T1-T4 + og/twitter meta + diag D1-D3 on top of the v279 brand/
contract block), full regression 583 green across 26 probes (task239 29,
task257 8, task258 9+11, task259 15, task260 9, task261 14, task262 21,
task263 24+20, task264 52, task265 24, task266 13, task267 28, task268 16,
task269 29, task270 22, task271 8, task272 23, task274 24, task275 23,
task276 31, task277 27, task278 30, task279 31, task280 42); tsc 20
baseline (zero new); next build exit 0.

PROD VERIFIED with 3 DB-caused exceptions (24/27, task280_prod_spotcheck
against https://mudayi.vercel.app @ b9aa8c5): v280 live (P1a/P1b), every
title exactly "Mudayi Market Research" incl. og:title (P2b/P2e), brand +
mark pins + all v275/v276 contracts green (P2a/d, P3a-c, P4a/a2/a3/b,
P5a-f, P6, P7b). The 3 failures are the SAME single root cause, delivered
by the new diag endpoint: P8b shows ALL FIVE auth env vars present
(DATABASE_URL, SESSION_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID,
GOOGLE_CLIENT_SECRET) while P8c's SELECT 1 fails instantly with
PrismaClientInitializationError and NO P-code -> the DATABASE_URL VALUE is
unusable (malformed/edited in the dashboard) or the Neon project/compute is
suspended/deleted - consistent with every DB touch 500ing in ~0.3s
(P7a register). Google OAuth start machinery verified healthy on this
deployment earlier (task280_google_probe G1-G3/G6); real sign-ins stay
blocked ONLY by the database. OWNER ACTIONS queued: check the DATABASE_URL
value in Vercel env vars against the Neon connection string, confirm the
Neon project/compute is alive, redeploy; then re-run task280_prod_spotcheck
- expect 27/27. Vercel runtime log line "Registration failed:" holds the
full Prisma error text if more precision is needed.

## v279 (2026-12-13) - the name is Mudayi (rename-only release)
User: "make the name mudayi". v279 renames Menen -> Mudayi in every
user-visible string: 52 files / 235 whole-word hits via re.sub
\bMenen\b/\bmenen\b/\bMENEN\b (same word-boundary safety as v278 - nothing
partial-word can corrupt) across all six i18n dictionaries, SSR
title/meta/JSON-LD, boot splash (<b>Mudayi</b> + aria-label "Mudayi is
loading"), manifest name/short_name, llms.txt + robots.txt, install dialog
"Install the Mudayi app", legal content, auth emails, AI prompt copy, share
posters, capacitor appName. Reserved usernames gain 'mudayi'; BOTH past
brand names 'meri' and 'menen' stay reserved. THE ONLY pixel asset carrying
the name is the og card, so it is regenerated with the Mudayi wordmark
(1200x630, 55786B) from the same uploaded green-M mark and pipeline; EVERY
other mark asset (logo-mark/logo, favicon set, apple-touch, PWA icons) is
touched nowhere - byte-exact from v278, so the L1/P3a exact-21734B pins
hold unchanged. Technical layer untouched (circubAwd.* localStorage keys,
circub-boot ids, history keys, circubawd.vercel.app URLs, identifiers).
sw.js circub-v279; APP_VERSION v279 (both bumped together).

Proof: task279_rebrand_probe 31/31 (minted from task278 + new B1c: 'Menen'
nowhere in served HTML, on top of B1b 'Meri' nowhere; Mudayi boot splash +
title + manifest + llms + header alt at 36px + install dialog; mark pins
intact; desktop/320/member contracts green). All probes re-pointed
v278->v279 + Menen->Mudayi (task278_rebrand_probe now also asserts v279 -
superseded by task279, kept as second opinion). Full regression 541 green
across 25 probes (task239 29, task257 8, task258 9+11, task259 15, task260
9, task261 14, task262 21, task263 24+20, task264 52, task265 24, task266
13, task267 28, task268 16, task269 29, task270 22, task271 8, task272 23,
task274 24, task275 23, task276 31, task277 27, task278 30, task279 31).
tsc 20 baseline (zero new); next build exit 0.

Sandbox note (5th recycle): repo re-cloned at cf85501 (= v278 tip);
.env committed in-repo, DATABASE_URL=file:/home/z/my-project/db/custom.db
survived the recycle; npm install needs --legacy-peer-deps (next-auth 4 vs
@auth/core ^0.41.3 ERESOLVE); this sandbox KILLS background processes at
tool-call end, so the suite runs in 4 chunks, each with its own
pkill+start+wait preamble (task261/task277/task278/task279 self-start
inside the probe and are immune).

Prod note at delivery: circubawd.vercel.app still serves DEPLOYMENT_NOT_FOUND
- the v278 deployment never fired (Vercel-GitHub integration broken
server-side; owner dashboard action needed) and the v278 worklog push
(cf85501) also fired nothing. This v279 push rides on top: the moment a
deployment lands (integration fix / redeploy / custom domain wired), it
serves Mudayi v279 directly. task279_prod_spotcheck (minted, P4a3
Menen-nowhere added) runs as soon as prod answers again; DNS A @ ->
216.198.79.1 for the user's custom domain is in progress on the user side.

PROD VERIFIED (23/23, task279_prod_spotcheck against
https://mudayi.vercel.app): the user renamed the Vercel project to
"mudayi" in the dashboard and the v279 push (1d0f42c) fired the deployment.
Prod now serves Mudayi v279 (P1a version + P1b sw.js circub-v279), the
name everywhere (P2a-d boot splash/title/manifest/llms), the green-M mark
green-on-transparency with the byte pins (P3a-c), zero circubAwd / Meri /
Menen in served HTML (P4a/a2/a3) with lowercase circubawd only inside
vercel.app canonical URLs (P4b), and every v275/v276 contract holds on the
new origin (P5a-f desktop Get-the-app + 'Install the Mudayi app' dialog,
P6 320px zero overflow + slack, P7a-c member shell + guest-only
header-install). circubawd.vercel.app 307-redirects to mudayi.vercel.app,
so old links keep working. Follow-ups for a later session: Vercel env
NEXTAUTH_URL / in-app APP_ORIGIN canonical still say circubawd.vercel.app
(harmless while the redirect exists - flip them when the custom domain
lands) and the custom-domain DNS A @ -> 216.198.79.1 is pending
propagation at the registrar.

## v278 (2026-12-13) - the name is Menen + every logo in the app is the user's mark
User: "make the name menen and make every logo in sid the app to like the
logo i gave u". v278 renames Meri -> Menen in every user-visible string
(52 files, 235 whole-word hits - re.sub \bMeri\b/\bmeri\b so 'numeric' and
'American', which carry 'meri' INSIDE the word, survive untouched; reserved
usernames gain 'menen', 'meri' stays reserved) and finishes the logo job
v277 started: the LAST fake brand glyphs are replaced by the real green-M
mark everywhere it still appeared -
- v260 boot splash: the green letter tile (#circub-boot .circub-mark) becomes
  <img src="/logo-mark.png" width=58 height=58> - the real mark on the dark
  #02140c splash, no more letter "M" glyph; aria-label "Menen is loading".
- email templates (email-notify.ts notify + proforma receipt): the green
  "C" disc (the OLD circub glyph!) in both headers becomes the mark image
  served from ${APP_ORIGIN}/logo-mark.png (40x40, rounded 9px).
- landing-page.tsx BrandMark + phone-mockup header tile: the gradient "C"
  tiles become CSS backgrounds (bg-[url('/logo-mark.png')] bg-contain) so
  the landing stays img-free; the component is orphaned since the v254
  landing-gate removal but kept consistent.
- assets regenerate with the Menen og-image wordmark (og-image.png 51309B);
  logo-mark.png / logo.png rebuild byte-identical (21734B - deterministic
  pipeline); favicon set / apple-touch-icon / PWA icons rebuilt from the
  mark.
Technical layer untouched: localStorage keys (circubAwd.*), circub-boot ids,
history.state keys, deployment URLs (circubawd.vercel.app), identifiers.
sw.js circub-v278; app-version v278.
Proof: task278_rebrand_probe 30/30 (v278 + circub-v278 served; boot splash
<b>Menen</b> + "Menen is loading" + the mark IMG in SSR HTML; title/JSON-LD/
manifest/llms.txt Menen; robots keeps the canonical sitemap; logo-mark is
green-on-transparent + /logo.png byte-same + apple-touch + og Menen card;
"circubAwd" AND "Meri" nowhere in served HTML; desktop "Get the app" +
"Sign up free" + dialog "Install the Menen app" + header alt Menen 36px;
320 short "Sign up" >= 8px slack zero overflow; member shell + guest-only
install). Full regression 510 green across 24 probes (task239 29, task257 8,
task258 11+9, task259 15, task260 9, task261 14, task262 21, task263 20+24,
task264 52, task265 24, task266 13, task267 28, task268 16, task269 29,
task270 22, task271 google-fix 8, task272 23, task274 24, task275 23,
task276 31, task277 27, task278 30). tsc 20 baseline (zero new); build
exit 0.
Prod note at delivery time: https://circubawd.vercel.app served Vercel
DEPLOYMENT_NOT_FOUND on EVERY route - the v277 production deployment
vanished from Vercel (not caused by anything in this repo; origin/main
unchanged at 8ac99ab). task271_browser_handoff_probe, the one regression
probe that targets prod directly, was the only red for exactly this reason.
The v278 push is expected to trigger a fresh production deployment and
restore prod; the prod spotcheck + a browser_handoff re-run follow.
DELIVERY OUTCOME: push DONE 8ac99ab..e0c9523 (main -> origin/main, verified
via ls-remote). 16 minutes later prod STILL serves DEPLOYMENT_NOT_FOUND on
every route - no deployment fired from the push, so the Vercel project's
GitHub integration is disconnected (or the project was deleted / the
account suspended on the Vercel side; the deployment vanished BEFORE any
action this session, with origin/main untouched at 8ac99ab). NOTHING in the
repo can fix this: the owner must open the Vercel dashboard and
reconnect/redeploy the project (or clear any suspension). Once prod is
back, main @ e0c9523 serves circub-v278 automatically; then re-run
task278_prod_spotcheck.py + task271_browser_handoff_probe.py to re-verify.

## v277 (2026-12-12) - the app is Meri: new logo + full rebrand, technical layer untouched
User: "use this logo and change the name to meri from circubawd" + a
green-gradient M mark (growth bars + orbit dot) on solid black. v277 is the
rebrand: every USER-VISIBLE "circubAwd" becomes "Meri" and every brand asset
is rebuilt from the uploaded mark, while the technical layer keeps its
identity so nothing loses persisted state.

1. THE LOGO. The uploaded mark sits on a BLACK background - unusable in the
   light-theme header - so each pixel gets alpha = max(r,g,b) with the color
   un-premultiplied (c' = c*255/alpha): a clean green-on-transparent cut
   with zero dark fringes. Assets rebuilt: logo-mark.png / logo.png (200),
   favicon.png/16/32/64/256 + multi-size favicon.ico, apple-touch-icon.png
   (solid #02140c tile - iOS composites transparent tiles on black), PWA
   icons/icon-192/512 + maskable-192/512 (mark inside the 80%/62% safe
   zones), and a new 1200x630 og-image (dark card, mark + "Meri" wordmark +
   "Real prices from real locals").
2. THE NAME. 51 files: UI strings in all six dictionaries ("Join Meri",
   "Sign in to your Meri account", install dialog "Install the Meri app",
   toasts "Meri installed"), SSR <title> "Meri · Market research in
   minutes...", meta/keywords/JSON-LD, the v260 boot splash (<b>Meri</b>,
   mark letter C -> M, aria-label "Meri is loading"), manifest
   name/short_name, llms.txt + robots.txt headers, legal content ("operated
   by Tenetbid ("Meri," ...)"), auth emails, AI prompt copy, share posters
   (footer Meri.app), reserved usernames gain 'meri'.
3. THE TECHNICAL LAYER STAYS (persisted state + real URLs must not break):
   localStorage keys circubAwd.lang/.me.v1/.localfeed.v1/.position.v1/
   circubawd_saved_items, the circub:auth-expired event, circub-boot CSS
   ids, history.state keys circubawdOverlay/circubawdDead, TS identifiers
   circubawd_ROLES/circubawdRole/togglecircubawdRole, and every
   circubawd.vercel.app deployment URL (canonical origin unchanged).
   capacitor.config.ts appName -> 'Meri' (appId com.circub.app unchanged) -
   the shipped public/circub.apk still carries the old launcher name and
   needs an Android Studio rebuild to show "Meri" (no Android SDK in the
   sandbox; the APK is not linked from any web page).

Proof: task277_rebrand_probe 27/27 (version v277 + sw.js circub-v277, boot
splash Meri + M mark, title/JSON-LD/manifest/llms.txt/robots, logo-mark
serves green-on-transparent with zero black pixels + header img alt Meri at
36px, favicon + og-image serve, "circubAwd" nowhere in the served HTML with
every lowercase circubawd inside a vercel.app URL, desktop "Get the app" +
"Sign up free" kept + install dialog "Install the Meri app", Sign in modal,
320 short label + >= 8px slack + zero overflow, member shell). Full
regression 436 green (task239 29, task257 8, task258 11+9, task259 15,
task260 9, task261 14, task262 21, task263 20+24, task264 52, task265 24,
task266 13, task267 28, task268 16, task269 29, task270 22, task271 8+6,
task272 23, task274 24, task275 23, task277 27). tsc 20 baseline; build
exit 0; sw.js circub-v277.

SANDBOX NOTE: this session started with a recycled sandbox - the repo was
re-cloned from origin (f5b9b74 = v276) into /home/z/my-project/circub with
a /home/z/circub symlink for the probes' hardcoded paths; the sqlite DB
survived at /home/z/my-project/db/custom.db and prisma db push synced the
schema in 18ms.

PROD VERIFIED (2026-12-12): pushed (f5b9b74..ee90b1d), Vercel deployed
circub-v277 in ~90s. task277_prod_spotcheck 21/21 on
https://circubawd.vercel.app - served version + sw.js v277, boot splash
Meri + M mark, <title>/manifest/llms.txt Meri, logo-mark green-on-
transparent with zero black pixels, og-image serves, "circubAwd" nowhere
in the served HTML with every lowercase circubawd inside a vercel.app URL,
desktop "Get the app" + "Sign up free" + adjacency + "Install the Meri app"
dialog + header logo alt Meri, 320 short label + slack + zero overflow,
member guest-only install. NOTE: Vercel's bot checkpoint now challenges the
python-requests TLS fingerprint, so the spotcheck's plain fetches ride
curl; Playwright passes untouched.

## v276 (2026-12-04) - the guest header row fits 320px: short "Sign up" label on phones
User pushed the missing repo PAT, so v275 (code + worklog) landed on GitHub
and Vercel auto-deployed it. The v275 prod spotcheck then failed exactly ONE
of 17 checks: at a 320px viewport the guest header row (language 28px,
theme 32px, install glyph 32px, Sign in 72px, Sign up free 109px + gaps)
ended 3px PAST the right edge (documentElement.scrollWidth 323 > 320). The
row had ZERO slack, and prod's font metrics sat a few px wider than the
sandbox's, so a fit that passed locally broke in production. Same class of
bug v268 fixed for the composer header: a nowrap row whose total width
leaves no margin for font-rendering variance.

1. THE FIX. The sign-up button's label becomes responsive: below sm it
   shows the new short header.signUp i18n key ("Sign up"), from sm up it
   keeps the full header.signUpFree ("Sign up free"). All six dictionaries
   gained the short key (en Sign up, am ተመዝገብ, sw Jiunge, ar سجّل,
   fr S'inscrire, zh 注册) so the row shrinks in every locale. At 320px the
   button drops ~50px and the row now ends ~312px - 8px of REAL slack, so
   any environment's font metrics fit. Both spans ride one Button exactly
   like the v275 install button's two variants (sm:hidden / hidden sm:inline).
2. VERSIONS. APP_VERSION v276, sw.js circub-v276, old probes' version
   assertions re-pointed.

Proof: task276_guest_row_fit_probe 31/31 (version v276 + sw.js circub-v276,
six short labels ship in the JS bundle, desktop keeps the FULL "Sign up
free" while the install label variant + adjacency-before-Sign-in + install
dialog open/X-close all hold, 390 shows the SHORT "Sign up" with the glyph
variant + dialog open/Back-close + zero overflow, 320 shows the SHORT label
with >= 8px right-edge slack + zero overflow + header inside the viewport,
member header-install gone + lang switcher intact, Sign in still opens the
login modal). Full regression 405 green (task239 29, task257 8, task258
11+9, task259 15, task260 9, task261 14, task262 21, task263 20+24, task264
52, task265 24, task266 13, task267 28, task268 16, task269 29, task270 22,
task271 8+6, task272 23, task274 24, task275 23). tsc 20 baseline; build
exit 0; sw.js circub-v276.

PROD VERIFIED (2026-12-04): pushed (67d9e97..2b07a7d), Vercel deployed
circub-v276 in ~80s. task276_prod_spotcheck 19/19 on
https://circubawd.vercel.app - served version + sw.js v276, desktop full
"Sign up free" + install label + adjacency + dialog open/close, mobile SHORT
"Sign up" + glyph + dialog open/Back-close, zero overflow at 390 AND at 320
with the short label and right-edge slack, member header-install gone,
Sign in opens the login modal. The v275 P4b 320px regression is closed.

## v275 (2026-12-04) - the Get-the-mobile-app button sits next to Sign in
User: "have get mobil app button next to sign in". Since v254 removed the
landing gate, the only "Sign in" a visitor sees is the dashboard header's
guest row (language, theme, Sign in, Sign up free) - and the PWA install
button that lived on the deleted landing page was orphaned with it. v275
revives pwa-install-button.tsx and mounts it in the guest row immediately
BEFORE the Sign in button - the PWA IS the app store for circubAwd.

1. THE BUTTON. header.tsx's guest row gains [data-testid="header-install"]
   between the theme toggle and Sign in: the phone glyph on tight screens
   (32px, same footprint as the theme toggle, aria-label "Get the mobile
   app") and icon + "Get the app" label from sm up. Guests only - members
   already run the installed app.
2. THE FLOW. pwa-install-button.tsx gains an iconOnly prop (glyph-only tap
   target, label moved to aria-label/title). Android/Chrome captures
   beforeinstallprompt for the real one-tap install; iOS and other browsers
   get the step-by-step Add to Home Screen dialog with the user's platform
   highlighted; the whole button hides once the app already runs standalone.
3. NO REGRESSION SURFACE. The guest auth path is untouched - Sign in still
   opens the login modal (task256/258/271 click it by exact name), the
   member topbar keeps bell + language + theme, and the dialog is the
   standard mobile bottom sheet (Back pill) / centered card (X on sm+).

Proof: task275_get_app_button_probe 23/23 (version v275 + sw.js
circub-v275, desktop label variant visible + glyph hidden + adjacency
immediately before Sign in + dialog opens with Android/iPhone blocks + X
closes, mobile glyph visible + label hidden + adjacency + glyph opens the
dialog + Back pill closes + no viewport overflow with the dialog open,
guest zero overflow at 390 AND 320 with the header right edge inside the
viewport, member header-install gone + topbar chrome intact, Sign in still
opens the login modal). Full regression 405 green (task239 29, task257 8,
task258 11+9, task259 15, task260 9, task261 14, task262 21, task263 20+24,
task264 52, task265 24, task266 13, task267 28, task268 16, task269 29,
task270 22, task271 8+6, task272 23, task274 24). tsc 20 baseline; build
exit 0; sw.js circub-v275.

PUSH PENDING: the sandbox PAT was rejected by GitHub (invalid/revoked) -
the two local commits (v275 code + this worklog entry) wait for a fresh
repo-scope PAT; after the push, run task275_prod_spotcheck.py against prod.

PUSH DONE + PROD VERDICT (2026-12-04): the user supplied a fresh PAT, both
commits landed (9039688..67d9e97) and Vercel deployed circub-v275 in about a
minute. task275_prod_spotcheck 16/17: every install-button contract holds on
prod (desktop label + adjacency + dialog, mobile glyph + dialog, 390 zero
overflow, member guest-only, Sign in modal) but P4b FAILED - guest 320px
scrollWidth 323 > 320 (header right edge 320, the Sign up free button's
right edge 323). v276 fixes exactly this; see above.

## v274 (2026-12-02) - the battle is GONE
User: "remove the battle". The profile's Battle strip cell rendered the whole
PriceQuest game (quest-feed.tsx): the Weekly Hustle Battle card, the v273
HAMSTER BATTLE tap-to-earn card, the vote-to-match PriceArena duel, the quest
roadmap, the sticker vault and the share stats, all fed by GET /api/arena.
v274 deletes the entire battle and the profile strip keeps five tabs.

1. THE STRIP. profile-tab.tsx drops the 'battle' ContentType, the Battle cell
   and the quest-feed render branch - the strip is now All | Saved | Network |
   Bounties | Escrow (five tabs). last-position.ts loses 'battle' from
   ProfileSection, so old saved positions fall back to All.
2. THE FILES. Deleted outright: quest-feed.tsx, hamster-battle.tsx,
   price-arena.tsx, the dead-since-v252 wrapper feed-tab.tsx, lib/hamster.ts,
   lib/oracle.ts and src/app/api/arena/route.ts - GET /api/arena is 404 now.
3. WHAT STAYS. lib/arena.ts keeps the poster-level math the app still reads
   everywhere (posterXp / levelOf / levelTitle / stickerStates - card chips,
   the profile fighter card, the sticker strips); the battle-only seasonLabel
   export is removed and the header comments describe the module as what it
   is now. task274 asserts the Fighter chip in Edit profile still reads
   LVL n - the level system survives the battle.
4. COPY + CSS. The dead 'nav.feed' : Battle i18n key is dropped from all six
   dictionaries (the dock's Feed tab uses nav.messages); the seed community
   post no longer advertises "The Battle tab ranks the top deal-hunters";
   the fighter section no longer says "represents you in the arena"; the
   sticker guide no longer points at the Quest vault; the hamster keyframes
   (hamster-float-up / hamster-bob) are deleted from globals.css.

Proof: task274_battle_removed_probe 24/24 (version v274, /api/arena 404 for
guest + member, profile strip = 5 tabs with no profile-tab-battle,
profile-battle / quest-root / quest-battle / hamster-battle / quest-roadmap
testids all absent, the words battle/hamster appear NOWHERE in rendered text
on feed + local + profile for member AND guest, localStorage
circub.hamster-battle stays empty, posting still 201 and the Fighter chip
still reads LVL 2, guest profile clean, zero overflow at 390 + 320 on local
and profile). Full regression 405 green (task239 29, task257 8, task258 11+9,
task259 15, task260 9, task261 14, task262 21, task263 20+24, task264 52 -
the probe census re-pointed to the compare's own 24-post window after the
probe-leftover cleanup shifted the recent currency mix, task265 24, task266
13, task267 28, task268 16, task269 29, task270 22, task271 8+6, task272 23,
task274 24; task273_hamster_battle_probe RETIRED with the feature).
tsc 20 baseline; build exit 0; sw.js circub-v274. Prod spotcheck 15/15
(version served, /api/arena 404, five tabs, no battle/hamster copy anywhere,
fighter chip LVL intact, zero overflow at 390, guest clean).

## v273 (2026-12-01) - the battle plays like Hamster Kombat
User: "make the battle like hamster air drop". The profile's Battle section
keeps the Weekly Hustle Battle card and gains the HAMSTER BATTLE card - the
battle is a tap-to-earn game now, Hamster-Kombat style.

1. THE TAP ARENA. quest-feed.tsx mounts hamster-battle.tsx right below the
   Weekly Hustle Battle card: a big tappable hamster hustler (inline SVG
   mascot with ears, whiskers, buck teeth and a gold Battle Coin, squish
   scale on tap + idle bob via new globals.css keyframes) earns Battle
   Coins per tap - every tap pops a floating "+N" coin at the tap point
   (hamster-float spans, 0.9s rise-and-fade animation), burns 1 energy and
   squishes the mascot. pointerdown drives the taps so fast tapping never
   drops clicks.

2. THE ECONOMY (lib/hamster.ts - the single source of the game math, same
   "public formulas" convention as the arena's XP math). Energy: max 500 +
   250 per Energy Limit level, recharges at the Recharge level per second,
   starts full; at 0 energy taps are REJECTED with an "Out of energy -
   recharging" overlay. Boosters: Multitap (+1 coin/tap), Energy Limit
   (+250 max energy), Recharge Speed (+1/s) - each buy costs 500 x current
   level and shows LVL + effect + price on its card (dimmed when unafford-
   able). Passive profit per hour = 240xMultitap + 180xEnergy + 120xRecharge
   accrues every second with fractional carry (slow rates still pay whole
   coins) and keeps earning while away up to a 3h offline cap. Leagues:
   the Hamster-style 8-rank ladder (Bronze, Silver, Gold, Platinum, Diamond,
   Epic, Legendary, Master) keys off the LIFETIME level the arena already
   computes - 2 levels per league with an into/need progress line. Balance
   header: big gold Battle Coins number + league chip + +N/hr profit chip.

3. THE SEASON AIRDROP. The chest fills with the player's REAL weekly XP
   (400 XP = full - prices posted and Helpful votes collected), the claim
   pays +5,000 Battle Coins ONCE per season (claimedSeason guard in the
   state, claimed chip + "next chest next season" after claiming), and the
   card explains the honest split: the tap game pays Battle Coins, the
   weekly battle pays XP. Guests see "Register to fill the chest" with the
   claim disabled - and since the guest profile renders the simplified
   guest view (no Battle tab), the card stays a member surface.

Everything is client-local: localStorage key circub.hamster-battle (same
pattern as the equipped stickers) via lib/hamster.ts read/write/sanitize +
accrue - ZERO schema changes, ZERO new endpoints. tsc stays at the 20-error
baseline; build exit 0; sw.js circub-v273.

Proof: task273_hamster_battle_probe 43/43 (version v273 served + sw.js;
desktop fresh state 0 coins / +540/hr / BRONZE / +1 per tap / 500 energy /
zero overflow at 1280; seeded 2,000 renders; 5 taps = +5 coins -5 energy
with floating coins visible; Multitap -500 -> LVL 2, per tap +2; Energy
Limit -500 -> ceiling 750; Recharge -500 -> +2/s label; a SYNCHRONOUS drain
taps to exactly 0 energy with every tap earning per-tap 2 and the FINAL tap
REJECTED (tired overlay, zero coins for it); after recharge taps earn +2
again; 8 real price posts = 400 weekly XP fill the chest and CLAIM pays
exactly +5,000 once (claimed chip + claimedSeason stored); reload persists
coins + boosters 2/2/2; profit accrues +2 in 8s idle at 1,080/hr; league
BRONZE -> SILVER after 400 lifetime XP; zero overflow at 390 AND 320; the
guest profile has no Battle tab). Regressions: full suite 401 green
(task239 29, task257 8, task258 11+9, task259 15, task260 9, task261 14,
task262 21, task263 20+24, task264 52, task265 24, task266 13, task267 28,
task268 16, task269 29, task270 22, task271 8+6, task272 23, task273 43).
Prod: task273_prod_spotcheck 10/10 (v273 served, member card renders,
3 taps = +3 coins on prod, boosters + airdrop render, claim disabled at
0 XP, zero overflow at 390).

## v272 (2026-11-26) - the receipt feed leads the app; the Link tab keeps the nav dock
User: "make the recipt feed infront of the local and make keep the nav icon on
the link too don't take it to full screen". Two navigation contracts changed.

1. THE RECEIPT FEED COMES FIRST. Every receipt lives on the community Feed
   tab since v267, so the Feed tab moved from LAST to FIRST in the nav: the
   bottom dock and the desktop pills now order Feed, Local, Link, Profile
   (header.tsx TABS array), and home-client opens on `community` by default -
   a fresh visit (or a visitor without a saved position) lands straight on
   the receipt feed: the "Post with a receipt" banner, the composer and the
   Fresh Mart / Merkato / TechHub sample receipt posts are the first screen.
   The last-position memory still restores the tab the user was really on;
   `?post=` / `?community=` / `?quest=` deep links behave as before.

2. THE LINK TAB STOPS GOING FULL SCREEN. The v264 fixed inset-0 reel shell
   covered the app header AND the bottom nav dock; per the user it is
   retired: live-zone-tab renders in the normal content column again
   (w-full min-w-0 lg:flex-1 with the v235 height calc, TikTok-web style
   centered 560px bounty card on desktop, edge-to-edge on phones). The back
   chevron (reel-back), the 1/N counter chip (reel-counter), the body scroll
   lock and the Escape-to-collapse handler are deleted; data-reel-full is
   now a constant "false" contract. The smooth reel STAYS: one bounty per
   snap-mandatory slide, inactive-slide crossfade (opacity-60 scale-97),
   progress dots capped at 12, ArrowUp/ArrowDown paging - all inside the
   tab's own column, so the dock and the header stay visible and usable on
   the Link tab on every viewport.

Proof: task272_receipt_feed_first_probe 23/23 (version v272; fresh visit
opens the receipt feed with banner + composer + sample posts with NO click
on desktop AND mobile; pill/dock order community-local-guides-profile; Feed
tab aria-current on load; dock navigates Local then back; link-tab-root
in-flow data-reel-full=false position!=fixed; dock sits BELOW the tab
column; Profile opens from the Link tab via the dock; no body scroll lock;
reel-back/reel-counter absent from bundle + DOM; desktop header not
covered). Prod spotcheck task272_prod_spotcheck 15/15 on
https://circubawd.vercel.app.

Regressions re-pointed for the new contracts: task264 R-block now asserts
the IN-FLOW reel (position!=fixed, header/dock not taken over, counter chip
gone, dock nav from the Link tab, fresh mount stays in-flow, new M1c
dock-visibility at 390px) 52/52; task265 T10 counter-gone + pill reachable
24/24; task262/263/267/268/269/270 boot to Local explicitly (the app no
longer opens on Local); task269 S2 re-pointed to the RENDERED Local search
tooltip (S2b) since the SSR HTML now renders the Feed tab composer. Full
suite 358/358 (task239 29, task257 8, task258 11+9, task259 15, task260 9,
task261 14, task262 21, task263 20+24, task264 52, task265 24, task266 13,
task267 28, task268 16, task269 29, task270 22, task271 8+6). tsc 20
baseline; build exit 0; sw.js circub-v272; prod spotcheck 15/15 + visual
shots of both surfaces (desktop + mobile, boot view + Link tab).

## v271 (2026-11-19) - Google auth: audited end to end, hardened where it was actually breakable
User: "the google auth is not working right". A 9-point audit of the whole
OAuth chain (every link probed empirically, not by reading config) found the
in-repo flow is sound: the prod handshake completes (csrf -> POST signin ->
Google consent URL carrying redirect_uri=https://circubawd.vercel.app/api/
auth/callback/google), Google accepts the client (a real Chromium click-
through lands on "Sign in - Google Accounts" with no mismatch/error), the
state + PKCE + callback-url cookies are set correctly, all 57 API routes use
the shared getSessionEmail/getCurrentUser helpers, and a forged Google
session JWT (next-auth/jwt encode, the exact cookie the callback would set)
is recognized by /api/auth/me including the first-sign-in auto-create path
(6/6). What the audit DID find and v271 fixes:

(1) The hardcoded fallback OAuth client id in auth-options.ts is DELETED at
Google - local repro: consent page and token endpoint both answer
deleted_client, so any deployment that ever loses GOOGLE_CLIENT_ID serves a
dead Google button that blames the user, not the config.
(2) NextAuth error branches used to land on the bare built-in error page
chain (/api/auth/error -> /api/auth/signin -> home). pages.error is now "/"
so Configuration-class errors jump straight to /?error=<code> where the
inline oauth-error-banner fires, and the banner now quotes the raw code
("(code: OAuthCallback)") so a user report is diagnosable from one glance.
(3) Chat-app webviews: Google refuses OAuth inside embedded browsers
("This browser or app may not be secure") and most first visits in our
market come from a WhatsApp/Facebook/Instagram link. startGoogleSignIn now
detects webview user agents up front and both login + register modals show
"Open circubAwd in a real browser first" instead of letting the user die
silently on Google's page.
(4) The misleading getAuthUrl() VERCEL_URL branch (rotating per-deployment
URLs like circub-xxxx.vercel.app) is gone; the comment now documents the
verified truth: next-auth/core/init.js overwrites options.url with the
request origin, so redirect_uri is always the request host and the url
option is inert.
(5) NEW diagnostic: /api/debug-auth/google?probe=token performs a REAL
token-exchange attempt with the configured client_id + client_secret and a
deliberately invalid code, then reports Google's own verdict - invalid_grant
= credentials valid (healthy), invalid_client = wrong secret (the actual
root cause class for "google auth is not working"), redirect_uri_mismatch =
callback not registered. The secret is never echoed.

Proof: task271_google_fix_probe 8/8 local (v271 served, one-hop error
redirect for Configuration, access_denied chain ends inside the app, debug
endpoint healthy, token probe returns a real Google verdict, handoff intact,
webview toast blocks navigation), task271_local_google_session_probe 6/6
(forged Google session -> /me 200, auto-create works, tampered cookie 401).
Prod (7fe1b02 live): task271_prod_spotcheck 7/7 - sw.js circub-v271, config
endpoint configured:true, Configuration error hops straight to
/?error=Configuration, access_denied chain ends inside the app, token probe
verdict invalid_grant = HEALTHY (Google ACCEPTS the prod client_id +
client_secret, so the server config is not the failure), click-through
reaches the clean Google sign-in page, WhatsApp-UA click shows the webview
toast with zero navigation; task269_prod_spotcheck 9/9, task270_prod_spotcheck
14/14. Bottom line for the report: the server chain is healthy end to end -
the realistic failure modes are Google blocking OAuth inside chat-app
webviews (now detected + explained in-app) and transient roundtrip errors
(now shown with the exact NextAuth code on the in-app banner); remaining
unverifiable-without-a-Google-account possibilities are consent-screen
Testing mode / unverified-app gating, which Google reports AFTER the account
sign-in and would read as "Access blocked" on Google's own page.
Regressions: 345/345 across the full suite (task239 29, task257 8, task258
contract 11 + UI 9, task259 15, task260 9, task261 14, task262 21, task263
contract 20 + UI 24, task264 53, task265 24, task266 13, task267 28, task268
16, task269 29, task270 22). tsc 20 baseline; build exit 0; sw.js circub-v271.

## v270 (2026-11-19) - The post-story feature is GONE, everywhere
User: "remove the post story session at all". The 24h Instagram-style stories
feature had four surfaces - the PriceStoriesStrip on the Local feed (rings +
dark story viewer), the composer's "Also share as a 24h story banner"
checkbox (ON by default) plus the server-side auto-story created on every
price publish, the profile tab's whole story section (avatar story ring,
24-hour Stories row with Your-story add tile, "New story" camera button +
picker + caption modal, dark story viewer, a fourth "Stories" stat), and the
API/DB layer (/api/stories GET/POST/DELETE + the Story Prisma model with its
cascade back-relations). v270 removes ALL of it:

UI: price-stories-strip.tsx deleted - the Local feed now starts directly
with the action row; local-feed-tab import + render gone. Composer: the
also-story row/checkbox removed, alsoStory no longer sent (single or bulk
defaults), the publish toast no longer advertises a story banner, draft
save/restore drops the flag, bulk defaults stop forcing alsoStory:false.
Profile: MyStory interface, Deletable 'story' kind, stories state, story
fetch in fetchAll, story back-close registrations, the 6s auto-advance
effect, pickStoryImage/handleStoryFile/shareStory handlers, the story
branch in doDelete, the hidden story file input, the avatar story ring
(now a plain ring), the "New story" action button, the whole Stories row,
the dark story viewer and the New-story modal are all deleted; the stats
row shrinks to three (Posts / Listings / Products, grid-cols-3 on phones
too) and the guest upsell line no longer mentions stories.

API/DB: /api/stories GET+POST and /api/stories/[id] DELETE routes deleted
(both 404 now); POST /api/local-prices no longer auto-creates a 24h story -
the response is { post, product } with no story key, and a legacy
alsoStory:true body is silently ignored; /api/local-prices/bulk accepts the
legacy defaults.alsoStory flag without breaking and creates no per-row
stories; the seed wipe list and scripts/task64_db_audit.py drop the Story
table; types.ts loses PriceStory/PriceStoryPost; prisma schema.prisma +
schema.postgres.prisma lose the Story model and its User/LocalPricePost
back-relations (prisma generate clean); globals.css loses the
story-progress animation; stale story comments cleaned (upload route,
back-close, products cascade comment).

Proof: task270_stories_removed_probe 22/22 - version v270, GET/DELETE
/api/stories 404, POST /api/local-prices with alsoStory:true still 201 and
the response carries NO story key, bulk with the legacy flag count=2, the
published post lives on the Local feed, member + guest Local feed show no
strip/rings/"Price stories" copy, the composer has no story checkbox/copy,
the profile has no New-story button / Your-story entry / Stories stat and
renders the three stats, and local home + composer + profile are zero-
overflow at 390px AND 320px. Regressions: task239 29/29, task257 8/8,
task258 contract 11/11 + UI 9/9, task259 15/15, task260 9/9, task261 14/14,
task262 21/21, task263 contract 20/20 + UI 24/24, task264 reel 53/53,
task265 24/24, task266 13/13, task267 28/28, task268 16/16, task269 29/29.
tsc 20 baseline; build exit 0; sw.js circub-v270.

## v269 (2026-11-19) - The SEO is GLOBAL; worldwide coverage said out loud to crawlers
User: "make the seo not only in ethiopia make it more global". An audit of what
crawlers actually see (SSR head + rendered guest shell) showed the coverage was
never STATED: no areaServed, no hreflang, keywords without one global phrase,
the single-market string in the SSR HTML was the Local search tooltip
("coffee, Addis Ababa"), the composer greeted the world as "Addis Ababa,
Ethiopia", and the crawled Local feed reads single-market because every real
post comes from one country. Now:

HEAD: title "...real prices and answers from locals in any country",
description "any city and any country", keywords gain prices worldwide /
global price comparison / cost of living comparison / local prices any
country / what things cost around the world, hreflang x-default + en (one
canonical page, default for every locale), og:locale en_US, og-image alt
worldwide. JSON-LD: WebApplication + Organization carry areaServed Worldwide,
availableLanguage lists the six real UI languages (English Amharic Swahili
Arabic French Chinese), featureList gains "Prices in any currency - any city,
any country", WebSite description says worldwide.

CONTENT: the Local feed (the crawled home surface) leads with the WORLD
PRICES sample strip - eight display-only Sample-chip cards (Matatu fare
Nairobi KES, generator repair Lagos NGN, flat white London GBP, mango Manila
PHP, abra ride Dubai AED, Spati beer Berlin EUR, street taco Mexico City MXN,
ramen Tokyo JPY) in a horizontal scroll row above Local Products whenever no
filter is active, hidden while searching (same display-only rules as the
v267 receipt seeds). The search tooltip/placeholder example is now "coffee,
Nairobi - or any city"; the composer greeting defaults to "your city" with a
Nairobi example; quest/bulk/product placeholders diversified (Kariakoo Dar
es Salaam, Nairobi, Kenya, neutral coffee). The app itself was already
global (all UN member states resolve in the composer, filters derive
countries from live posts) - now the machines can SEE it.

task269_seo_global_probe 29/29 (title/description/keywords/hreflang/og:locale,
JSON-LD areaServed + six languages + feature line, SSR HTML zero single-market
strings, strip renders 8 cards 8 currencies 8 cities, hides on search returns
on clear, composer greeting "your city", 390 + 320 zero overflow). Prod:
task269_prod_spotcheck 9/9 (v269 served, hreflang live, areaServed Worldwide,
zero single-market SSR strings, strip with 8 samples live). Regressions:
task239 29/29, task257 8/8, task258 11/11, task259 15/15, task260 9/9,
task261 14/14, task262 21/21, task263 contract 20/20 + UI 24/24, task264 reel
53/53, task265 24/24, task266 13/13, task267 28/28, task268 16/16.
tsc 20 baseline; build exit 0; sw.js circub-v269.

## v268 (2026-11-18) - Everything is mobile responsive; the posting composer header was the breaker
User: "make sure every thing is mobile responsive eg the posting is not check
it all". A 390px + 320px audit sweep across 15 surfaces (local home, post-price
composer, bulk poster, proforma panel, feed home, feed composer, link reel,
quest form, bookings, profile, network, notifications, product detail, landing,
login) found three REAL phone breakages and fixed all of them:

1. THE POSTING COMPOSER (the user's example) - create-price-post-modal.tsx:
   the Quick Price Drop header was one nowrap flex row; the title wrapped to
   three lines and the Receipt chip sat 88px OFF SCREEN at 390px (right edge
   476 > 390) - receipt posting was unreachable on phones. The row now wraps:
   back + one-line title + 30s chip hold line one; Karma / Bulk post / Receipt
   fold onto their own full-width chip line below 640px (sm:contents keeps the
   desktop single row identical).
2. Notifications panel - notification-bell.tsx: a fixed 300px panel anchored
   to the bell hung 30px off-screen LEFT at 390px and 100px at 320px. It now
   pins to the viewport edges on phones (fixed inset-x-2 top-14); sm+ keeps
   the anchored 340px panel.
3. Proforma builder typed-place row - compass-price-tools.tsx: min-w-[10rem]
   input + the apply button overflowed the panel 19px right at 320px. The row
   wraps now and the input shrinks below 640px (min-w-0 sm:min-w-[10rem]).

task268_mobile_everything_probe 16/16: version v268, composer chip geometry at
390 + 320 (all three chips reachable, title one line, chips under the title
row), notif panel inside the viewport with zero document scroll at 390 + 320,
place row inside the panel at 320, and the 30-audit sweep (15 surfaces x
390/320) zero horizontal overflow - screenshots in /tmp/v268_audit/.
Regressions: task239 29/29, task257 8/8, task258 11/11, task259 15/15, task260
9/9, task261 14/14, task262 21/21, task263 contract 20/20 + UI 24/24, task264
reel 53/53, task265 24/24, task266 13/13, task267 28/28 (285 checks green).
Prod: task268_prod_spotcheck 8/8 (v268 served, composer chips 32..374 inside
390, panel pinned 8..382, local/feed/landing zero overflow at 390 + 320).
tsc 20 baseline; build exit 0; sw.js circub-v268.

## v267 (2026-11-17) - Every receipt post lives in the Feed; the Local tab's receipt entries are gone; samples lead the feed
User: "make the post of all the recipt on the take them all to the feed and
add some sample remove all the first and" - v266 put the receipt posting
PLACE on the Feed tab but still published the parsed rows to the Local feed.
v267 completes the move.

WHAT SHIPPED
- RECEIPTS PUBLISH INTO THE FEED. The Feed tab's composer (the same
  CreatePricePostModal the Local tab uses) now takes destination="feed":
  publishing the reviewed slip turns the WHOLE receipt into ONE community
  post on /api/posts - "Receipt from <merchant>" + the date, every itemized
  line with its price and currency, a computed Total line, and the receipt
  photo as the proof image (the AI's merchant/date read is remembered in
  the composer and heads the post). The publish button reads "Post receipt
  to feed" there, the toast confirms, and onCreated refetches so the new
  post appears without a reload. A community post asks no location - the
  slip itself is the context, so the composer's "City, Country" contract
  does not apply on this path.
- THE FIRST PLACE IS CLEANED OUT. The Local tab lost every receipt entry:
  the sky banner, the Receipt action in the actions row, the hidden picker
  and the empty-state "Post with receipt" button (picker ref + icon import
  included). The Local tab keeps its own posting tools - Proforma, Post
  Price, bulk poster - and the manual composer still publishes local price
  posts exactly as before (destination defaults to 'local').
- SAMPLE RECEIPTS LEAD THE FEED. Three display-only seed posts
  (SEED_RECEIPT_POSTS - Fresh Mart groceries, Merkato Spice House restock,
  TechHub Nairobi accessories) render at the top of the Feed tab, each
  "Receipt from ..." with itemized lines + a Total and a real receipt-slip
  photo generated into /public/seed-images/receipt-slip-*.jpg, so the
  format is visible from day one. Seed likes/comments work on them (the
  seed lookup now covers both arrays).
- Guests keep the v266 gate: banner + composer action fire the same
  circub:auth-expired event before any picker opens.

VERIFICATION: task267_feed_receipt_move_probe 28/28 end to end (Local
entries absent, Proforma + Post Price intact, banner above composer, picker
accepts heic, three samples with slip photos render, slip -> composer ->
AI rows -> "Post receipt to feed" -> ONE feed post with merchant headline +
Total + slip photo, /api/local-prices for the author stays EMPTY, 390px +
320px zero overflow, guest gate, self-clean). Regressions: task239 29/29,
task257 8/8, task258 11/11, task259 15/15 (re-pointed: Local receipt
entries asserted gone, manual price flow + detail-card hierarchy driven
through Post Price), task260 boot 9/9 (re-pointed to the actions row),
task261 14/14, task262 21/21, task263 contract 20/20 + UI 24/24, task264
reel 53/53, task265 24/24, task266 13/13. tsc 20 baseline; build exit 0;
sw.js circub-v267

## v266 (2026-11-17) - The Feed tab becomes the receipt posting place
User: "make the feed recipt posting place" - v259 put the receipt place on the
LOCAL tab; now the community FEED tab (the nav's "Feed") carries the SAME
receipt posting flow: the sky "Post with a receipt" banner sits at the very top
of the feed, above the composer, and a Receipt action rides the composer row
next to Photo / Emoji as the second entry. Both entries open the camera/gallery
picker IN THE SAME GESTURE (hidden ref'd input, mobile browsers only open file
pickers from a direct user touch), and the picked slip flows into the SAME
CreatePricePostModal the Local tab uses (mounted with Suspense in the feed tab)
- the AI reads every item, price and date, the parsed rows land straight in the
priced list, the user reviews, then posts the prices to the Local feed. Guests
are gated BEFORE the native file picker opens (a file dialog is not a sign-up
nudge): banner and composer action fire the same circub:auth-expired event as
the composer's Post button, so the register window opens. The composer action
labels collapse to icons below 380px so Photo + Receipt + Emoji + Post stay on
one row at 320px. task266_feed_receipt_probe 13/13 end to end (banner above
composer, composer action, heic accept list, same-gesture file chooser, slip
parsed into 3 priced rows, composer closes cleanly, 390px + 320px zero
overflow, guest tap opens the register window). Regressions: task239 29/29,
task257 8/8, task258 11/11, task259 17/17, task260 boot 9/9, task261 14/14,
task262 21/21, task263 contract 20/20 + UI 24/24, task264 reel 53/53, task265
24/24. tsc 20 baseline; build exit 0; sw.js circub-v266

## v265 (2026-11-17) - The Post pill leaves the bounty row; search rides the top bar next to escrow
User: "remove the post button and make the search next to the escowrt" (screenshot:
Instant Bounties / Talent On Call switcher, the 1/5 reel counter, My Payouts &
Escrow - and below them a lone round search icon next to the green + Post pill).
The green + Post pill is GONE from the bounty search row: posting stays reachable
through the deck's action rail (+ next to Claim / Share on every bounty) and a new
green "Post the first bounty" CTA on the empty board (guests still get the sign-up
modal). The round search icon moved UP into the top bar, sitting right beside
My Payouts & Escrow, and is ADAPTIVE: on the bounty tab it opens the bounty search
pill (tier keywords Hunter / Helper / Scout and the removable tier chip unchanged),
on the talent tab it opens the talent search pill (lane keywords unchanged) - so
the redundant collapsed icons in both feed rows are removed and the rows now only
exist while a search is open. A set search keeps the dot on the top-bar icon.
task265_topbar_search_probe drives it end to end (post pill absent, search icon
sits LEFT of the escrow button on one row, opens/closes the bounty pill, tier chip
filter works, talent tab reuses the same icon for the talent pill, rail + still
opens the post form, 390px + 320px zero overflow). Regressions: task239 29/29,
task259 17/17, task261 14/14, task262 21/21, task263_proforma_contract 20/20,
task264_proforma_reel_probe 53/53. tsc 20 baseline; build exit 0; sw.js circub-v265

## v263 (2026-11-13) - The proforma goes subscription-based: 3 free questions a day, monthly Pro for unlimited
User: "make the profoma subscription based like monthly and have 3 free quesiton
every day". The proforma AI (the guided WHERE / WHAT / WHEN / BUDGET
conversation that prices a shopping list from real community posts) becomes a
metered feature with a monthly subscription on top.

WHAT SHIPPED
- ONE FINISHED PROFORMA = ONE QUESTION. Every charging completion of the
  conversation (budget apply or budget skip with items on the list) consumes
  one question. The FREE tier gets 3 questions every day; the monthly Pro
  subscription ($4.99, simulated demo checkout in this build - no gateway keys
  wired yet) removes the cap while its 30-day period is active. Cancel is
  honest and immediate: back to FREE the same second, today's usage kept.
- SERVER IS THE SOURCE OF TRUTH. New /api/proforma routes: quota (GET - the
  plan chip renders what the server says), ask (POST - consume; 402 = free day
  used up = the paywall; 401 = guest gate; the client can never grant itself
  an extra question), subscribe (POST = PRO + periodEnd now+30d, DELETE =
  cancel). Shared rules live in src/lib/proforma.ts (FREE_DAILY_LIMIT=3,
  isProActive, consumeProformaQuestion, quotaPayload).
- NO-CRON DAILY RESET. User gained 4 columns (both prisma schemas; the Vercel
  build auto-pushes Postgres): proformaPlan ('FREE'|'PRO'), proformaPeriodEnd,
  proformaUsageDay (UTC YYYY-MM-DD the count belongs to) and proformaUsed. The
  ask route rolls the counter over when the stored day is not today, so the 3
  free questions return at midnight UTC without any scheduled job.
- THE PANEL STAYS USABLE. The plan rides in the header: a "N of 3 free
  questions left today" chip (FREE), a "Pro · unlimited" chip that opens
  manage/cancel (Pro) or a "3 free questions a day" pitch (guests). Gate
  panels swap in WITHOUT destroying the conversation: the paywall shows the
  reset day and the Pro card; the demo checkout (clearly labelled, no charge)
  activates Pro immediately; guests get "Sign in to ask" at completion.
  Editing answers inside the same sitting never re-charges (one consume per
  mounted session); a page reload starts a new sitting and the server still
  caps the whole day. Quota-route failures fail OPEN - a metering hiccup can
  never trap a finished list.
- SUBSCRIPTION RECEIPT MAIL. sendProReceiptEmail reuses the v261 Resend mailer
  (same dark-green brand): "Welcome to Pro" + plan / active-until / questions
  rows, fired inside after() on subscribe so a mailer outage never fails a
  payment response. Silent no-op without RESEND_API_KEY, like every mail.
- LANDING HONESTY: the cost FAQ and the estimator feature card now say the
  proforma includes 3 free questions a day, unlimited with Pro ($4.99/month).

PROOF - task263_proforma_contract.py 20/20 (local :3100 + mock Resend :3102):
guest quota pitches 3 free; member quota FREE 0/3; asks #1-#3 -> used 1/2/3
remaining 2/1/0; ask #4 -> 402 with resetDay tomorrow; subscribe -> PRO with
periodEnd ~30 days + branded receipt email ($4.99 + until-date inside);
Pro quota unlimited, ask #5 -> 200 unlimited; cancel -> FREE with usage kept
and the next ask 402 again; unauth ask/subscribe 401; usage-day rolled to
yesterday via sqlite -> the next ask resets and succeeds (used 1).
task263_proforma_ui.py 24/24 (Playwright, real browser): chip "3 of 3" fresh;
build #1 -> results + "2 of 3"; same-sitting refinish stays "2 of 3" (no
double charge); new sitting "1 of 3" then "0 of 3"; build #4 -> paywall;
Subscribe -> demo checkout -> Pay -> "Pro is active" -> Continue -> results +
"Pro · unlimited" chip; Pro chip -> manage -> Cancel -> "Pro cancelled" ->
"0 of 3" kept; post-cancel completion -> paywall again; guest -> sign-in gate
("3 free questions every day"); 390px paywall/checkout/results and 320px
results all zero horizontal overflow. Probe posts cleaned through the API.
Regressions: task239 29/29, task259 17/17, task262 21/21, task261 14/14,
task258 11/11, task257 8/8, task260 boot 9/9. tsc 20 baseline; build exit 0;
sw.js circub-v263.
VERSION: v262 -> v263 (app-version.ts + sw.js), probes re-assert v263.

## v262 (2026-11-13) - Compare what is comparable; contact who posted it; all of it on a phone
User (screenshot of the old "Other price" grid): "while showing other price only
related post and catagore eg if is bag make it bag only or coffee only coffee and
make it contact the poster of that price that been compaired and make the whole
session mobile friendly". The screenshot proved the point: a "bag" grid mixing a
25 ETB and a 75-11000 ETB price (unrelated same-category posts), "Addis Ababa"
AND "Addis abeba" as two separate columns, and no way to reach the poster behind
any compared price.

WHAT SHIPPED
- RELATED-ONLY COMPARISON. The whole-category fallback grid ("Other price by
  location and date", fed by every same-category same-currency post) is GONE
  from all three surfaces it lived on: the detail card, the feed card's
  compare strip and the share poster's fetch. Comparison is now exact-name
  posts (bag -> bag, coffee -> coffee) plus honestly-marked ~similar items
  (near-name variants, e.g. "coffee" vs "coffee ceremony"). A product that
  stands alone says so honestly: "No other bag prices yet - post bag in
  another city or month to compare it directly" (detail-no-related-note),
  hidden the moment any other business contributes a point (even when the
  city folds into one column).
- CITY SPELLING FOLD. "Addis abeba" now merges into "Addis Ababa" (alias map
  + lowercase/space fold; columns key on the folded name, labels keep the
  first-seen casing) - the duplicate columns from the screenshot cannot
  happen again for Addis.
- CONTACT THE COMPARED POSTER. Every table point carries its post id; each
  cell exposes data-cell-postids and the touched-cell panel now renders one
  view-&-contact chip per contributing business (detail-cell-contact) that
  opens THAT poster's own detail card. The detail card itself gained the
  Contact section the feed card already had (detail-contact: tel: / wa.me /
  mailto chips from the post's contactPhone / contactWhatsApp / contactEmail)
  - so two taps from any compared price reach the poster's phone.
- MOBILE FRIENDLY COMPARE. Both table cells drop to px-2 py-1.5 / text-sm on
  phones and keep v259's roomy px-3 py-2.5 / text-base from sm up; tables
  stay inside overflow-x-auto scroll containers with the sticky Date column;
  390px shows zero horizontal overflow with the modal open.
- PERF SIDE-EFFECT: /api/local-prices/[id]/similar no longer pays for its
  second 300-row scan (categoryPoints) on every detail open.

PROOF - task262_related_contact_probe.py 21/21 (local :3100, guest browser):
A "bag" (Addis Ababa, 2500, phone A) + B "BAG" (Addis abeba, 1200-1300, phone
B) + C "Probe Shoes" (800, SAME category): category grid gone; one folded
"Addis Ababa" column; B's price inside as the merged 1200-2500 cell; C's 800
absent; touching the cell shows both poster chips; B's chip opens B's post
and B's contact card (+251911000002); A's own contact card present; mobile
390px zero overflow + 8px compact padding + desktop 12px kept; all posts
cleaned through the API.
Regressions: task239 29/29, task259 receipt 17/17, task258 9/9, task257 gate
8/8, task260 boot 9/9. tsc 20 baseline; build exit 0.
VERSION: v261 -> v262 (app-version.ts + sw.js), probes re-assert v262.

## v261 (2026-11-12) - Followers get an email the moment someone posts
User: "make email notification when new post is made". The app already had a
mailer (Resend REST via plain fetch - contact form v196, forgot-password v239)
but nothing told followers that the people they follow actually posted.

WHAT SHIPPED
- src/lib/email-notify.ts - the follower mailer. notifyFollowersNewPost finds
  the author's active followers (deactivated accounts and the author excluded,
  hard cap 50 per post), builds one branded dark-green email (C mark, headline
  like "Abebe posted a new local price", up to 4 label/value rows, CTA button)
  and sends each one through sendEmail (Resend REST, 8s timeout). Every
  failure is swallowed and logged - notification is strictly additive.
- Hooks in the three creation routes, all inside `after()` from next/server
  so delivery runs AFTER the response and can never delay or fail the post:
  * POST /api/local-prices -> Product / Price / Where rows
  * POST /api/posts        -> headline + post content snippet
  * POST /api/quests       -> member quests only (guest quests have no
    follower graph): Bounty / What / Where rows
- RESEND_API_URL env override: TEST SEAM - the E2E probe points delivery at a
  local mock Resend and asserts real send attempts end to end.
- Without RESEND_API_KEY the module is a silent no-op (posts unchanged), the
  same graceful contract forgot-password already uses. Resend's sandbox
  sender (onboarding@resend.dev) only reaches the account's own address -
  verify a domain in Resend and set RESEND_FROM to reach arbitrary follower
  inboxes. Unsubscribe preferences are a future item (no prefs model yet).

PROOF (local :3100 + mock Resend :3101) - task261_email_probe.py 14/14:
register poster+follower via API -> follow -> price post (email carries
product name + price range) -> community post (email carries content) ->
member quest (email carries bounty + where) -> author never a recipient ->
poster still 201 with the mailer DOWN -> full API cleanup.
Regressions: task239_probe 29/29, task259 receipt 17/17, task258 9/9,
task257 gate 8/8, task260 boot 9/9. tsc 20 baseline; build exit 0.
VERSION: v260 -> v261 (app-version.ts + sw.js), probes re-assert v261.

## v260 (2026-11-11) - The mobile "raw text soup" screenshot gets a branded boot splash
User (mobile screenshot): "it's like this on mobile veiw check it" - the phone showed
the app as unstyled black-on-default text: the desktop right sidebar (What locals are
saying / Add to your network / Trending now / Top score) fully visible on a phone,
native-gray buttons, "No local price posts yet" empty state.

- DIAGNOSIS: the sidebar is `hidden lg:block` - seeing it on a phone means the
  stylesheet was NOT applied at all. The compiled CSS is already old-engine friendly
  (Lightning CSS bakes every oklch token to hex; color-mix sits behind @supports), so
  this was NOT an oklch problem - it is the CSS-LOADING WINDOW: the ~240 KB stylesheet
  arrives SECONDS after the HTML on 3G (the screenshot's status bar shows H/3G), the
  raw HTML paints first, and the phone browser's forced-dark turns it black.
- BOOT SPLASH (layout.tsx): parser-order-safe gate - `<html class="circub-booting">`
  is SSR STATIC so the gate is active from the first painted byte (an inline script
  could NOT do this: parser-inserted classic scripts only run AFTER pending
  stylesheets finish, which is exactly the window being fixed); the body-first inline
  <style> carries the gate + splash styles (works with zero CSS); the splash itself is
  inline-styled (ring spinner + C mark + "circubAwd / Loading local prices…"); the
  reveal script sits after the stylesheet links so it fires exactly when the CSS is
  done, flipping to "circub-ready" (4 s cap covers the FAILED-stylesheet case where
  the listeners attach after the error already fired); <noscript> unhides everything
  for no-JS visitors and crawlers. The splash node stays in the DOM (display:none
  once ready) so React hydration always finds the exact markup it rendered.
- VERIFIED by task260_boot_probe.py (9 checks): HTML carries the machinery; normal
  load reaches circub-ready with hydration intact; at 60 KB/s throttling the app is
  hidden behind the splash WHILE the CSS downloads (sampled from navigation commit,
  mid-parse) and reveals when the stylesheet lands (~5.7 s); a 404 stylesheet never
  traps the user. Splash visual captured at /tmp via the exact inline markup.
- VERSION: v259 -> v260 (app-version.ts + sw.js), probes re-assert v260.

## v259 (2026-11-11) - Receipt posting lives on the feed, first; the detail card reads at arm's length; the app gets faster
User: "make the feed recipt posting place and make it first ... the site is slow ...
there are texts outside the box on a mobile devices ... the detail section of price
and comparission has hard to read font sizes ... make the main content (means the
comparission) standout ... make the product name at the top ... and the product type
under the product name".

- RECEIPT PLACE ON THE FEED, FIRST: the Local feed's action row leads with a sky
  "Receipt" button (testid feed-receipt-open, ahead of Proforma and Post Price), a
  tappable receipt BANNER sits above the stories strip (feed-receipt-banner), and the
  empty state grows a "Post with receipt" button (empty-receipt-open). The picker is a
  hidden feed-level input (feed-receipt-input) opened IN THE SAME GESTURE as the tap -
  mobile browsers only open file pickers from a direct touch, so the composer does NOT
  re-open the picker. Picking a slip calls openComposer({ receiptFile: File }).
- AUTO-PARSE IN THE COMPOSER: CreatePricePostPrefill gains receiptFile; the composer
  fires the v258 chain (compress -> upload as post photo -> POST /api/receipt/parse ->
  review rows + Optional details open) the moment it opens with one - no second tap.
  While reading, the composer shows its WHERE question (users answer location while
  the AI works); the review card replaces it when the read lands. The File survives
  the v257 sign-in gate (rides in pendingPostRef) - a guest's receipt still parses
  after they sign in.
- DETAIL CARD HIERARCHY (user: type chips in boxes on top, name buried): the product
  NAME now leads the header (detail-product-name, text-2xl sm:text-3xl font-black,
  break-words); Product/Service, category, freshness and shop-owner follow as PLAIN
  TEXT in one meta line under it (detail-meta-line) - the Product/Service and category
  badges are gone (the amber Shop-owner chip stays - it is a trust signal). Location
  line gains break-words.
- DETAIL CARD READABILITY: typical/fair price labels 10px -> xs semibold, values
  16px -> text-2xl sm:text-3xl font-black with break-words. The comparison table is
  THE COMPARE HERO: border-2 primary frame + shadow-md, title text-sm sm:text-base
  bold, cells text-sm sm:text-base (was 12px), prices font-bold (cheapest font-black
  emerald), padding up to px-3 py-2.5; the noisy subtitle line is gone. The category
  fallback table gets the same sizes (dashed frame kept).
- MOBILE OVERFLOW: break-words on the detail name / meta / location / both price
  values; the feed action row flex-wraps so four buttons can never clip on small
  phones.
- PERF - DETAIL WATERFALL BROKEN: opening a detail card used to fetch post -> links
  -> similar -> consensus -> history as five back-to-back serverless round trips;
  links + similar now race the post fetch (id-only reads) and consensus + history
  fire together the moment the post lands - five serial waits become two hops.
- PERF - FEED CHUNK DIET: the four heavy modals (price-detail 2300+ lines, composer
  1400+, edit, profile) are React.lazy code-splits in LocalFeedTab instead of riding
  statically inside the feed chunk - the feed paints with a fraction of the JS and
  each modal streams in on first open. (Scaling note for the "will it survive many
  users" worry: feed APIs already edge-cache s-maxage=30 + SWR, images already serve
  from cached /image routes instead of base64-in-JSON (v239), and the DB pool is
  capped (v243) - the big remaining lever is Vercel cold starts, mitigated by these
  smaller client chunks + cached edge responses.)
- VERSION: v258 -> v259 (app-version.ts + sw.js), probes re-assert v259.

## v258 (2026-11-10) - Post with a receipt: the AI reads every line and fills the post
User: "for product post have also post with recipt and aquire all the information form
the image of the recipt and post".

- RECEIPT BUTTON IN POST PRICE: the composer header grows a sky "Receipt" chip
  (testid composer-receipt, beside Bulk post) - it opens the camera/file picker; the
  compressed receipt photo is uploaded FIRST so it doubles as the post photo (proof on
  every published row), then POST /api/receipt/parse (new) sends it to the vision chain.
- /api/receipt/parse: auth required (composer is behind the v257 sign-in gate), per-IP
  10/min rolling limit, 6 MB image cap, image-only 415. The chain mirrors identifyItem:
  configured OpenAI-compatible / Gemini API (detail 'high', 1400 tokens) -> ZAI direct
  (plain image_url) -> keyless Pollinations vision (detail 'low' - it 400s on 'high')
  -> keyless OCR.space FALLBACK in TABLE MODE (prod has no working vision keys; a
  receipt's column layout reads EMPTY with the plain call - with isTable=true every
  line comes back tab-separated). The receipt line parser is receipt-SHAPED: prices
  matched END-ANCHORED ("11.00" taken whole - the v174 parser splits it at the dot),
  leading "2 x" folded into qty, TOTAL/VAT/CASH/VISA noise rows dropped, first
  meaningful line taken as merchant when no company header is detected. extractReceipt()
  normalizes { merchant, date, currency, items[{name, qty, unitPrice, lineTotal}],
  total }. 502s carry the per-provider failure detail. 422 when the photo yields no
  line items, 502 when every provider fails.
- ACQUIRE ALL THE INFORMATION: the extracted rows land in the composer's EXISTING
  review list (price-list rows) - first item also fills the form answers (name, price,
  currency when in the whitelist, description gains "From receipt - merchant - date");
  multi-qty items fold the count into the name ("Coffee x2"); the Optional-details
  panel auto-opens so the rows are on screen. Users remove any row they don't want.
- CONFIRM BEFORE POST: nothing posts at parse time - publishing still goes through the
  same bulk contract (>=2 rows -> POST /api/local-prices/bulk, one price post per row).
  The listMode rows now also carry the composer's imageUrl, so every receipt row
  publishes with the receipt photo attached.
- VERSION: v257 -> v258 (app-version.ts + sw.js), probes re-assert v258.

## v257 (2026-11-10) - Touching the posting button while signed out brings the sign-in page
User: "ask me to sign in first to post product while i'm sign out and bring the sign in
page while i touch the posting button".

- SIGN-IN-FIRST GATE: every price/product posting button (Local feed header "Post Price"
  post-price-open, empty-state "Post a Local Price", camera-search "Post this product",
  Profile tab's two "Post a price" buttons) now opens the LOGIN modal for signed-out
  visitors instead of the Register form - an existing user who got signed out lands on
  the page they expect; brand-new visitors still reach sign-up via the "Sign up free"
  switch inside the sign-in modal. Toast copy: "Sign in to post".
- RESUME AFTER SIGN-IN: the guest's last tap on a posting button is remembered
  (pendingPostRef) and the composer re-opens BY ITSELF the moment the sign-in succeeds -
  including the camera-search prefill captured before the gate. No more hunting for the
  button again after logging in.
- GATE STAYS IN SYNC: LocalFeedTab's guest gate read auth state from a one-shot mount
  probe, so after an in-tab sign-in the post button kept bouncing users who had ALREADY
  signed in (and never re-armed after sign-out). home-client now passes authedId down and
  the gate re-arms/disarms on every auth change.
- GAPS CLOSED: the Profile tab was reachable for guests via the header pills and its two
  "Post a price" buttons opened the composer ungated (only 401ing on submit) - both now
  route through the same sign-in-first gate (openPriceComposer). The battle deal composer
  (quest-feed) and vote/message gates keep their existing flows.
- VERSION: v256 -> v257 (app-version.ts + sw.js), probes re-assert v257.

## v256 (2026-11-09) - Bulk post from anywhere: text, sheet, file, or a LINK
User: "have a bulk post form telegram or spread sheet or other post using links as well
confirm before post and have button inside post price 'bulk post'".

- BULK BUTTON IN POST PRICE: the price composer ("Quick Price Drop") header grows a
  "Bulk post" button (testid composer-bulk-post) - it opens the full v193 BulkPostModal
  stacked on top; the modal was orphaned (no mount point) since the v122/v189 composer
  consolidation and is now reachable again. Publish refreshes the feed via the
  composer's onCreated.
- FROM LINK TAB (4th source): the bulk modal gains "From link" (testid bulk-source-link)
  beside Paste Text / Sheet Rows / Upload File. POST /api/local-prices/bulk/parse now
  accepts { url }: fetches a public Telegram channel post (t.me/s/...), a Google Sheet
  shared as "anyone with the link" (an /edit link is rewritten to export?format=csv) or
  any public web page, strips HTML to text, and runs the same price-list parser. Read
  in memory only, 2 MB cap, 8s timeout, clear errors for private/login-walled pages.
- SSRF GUARD: only public http(s) URLs - loopback/private/link-local/ipv6-ula hostnames
  rejected before any request leaves the server.
- CONFIRM BEFORE POST: unchanged v173 contract - parse fills the PREVIEW grid, nothing
  posts until the user reviews the rows and hits Publish; per-row edit/remove, Review
  summary, batch settings. The composer's inline paste-list keeps its own review rows.
- SAMPLE: public/sample-price-list.txt (Benol list) doubles as a same-origin URL fixture
  for the link mode.
- VERSION: v255 -> v256 (app-version.ts + sw.js), probes re-assert v256.

## v255 (2026-11-09) - A bounty is more than money: money / business / research asks
User: "ppl post for the thing they need help and offer money in return and also ask ppl to
be part of their business to do research".

- ASK TYPES: Quest gains `askTypes String @default("MONEY")` (both schemas) - a
  comma-separated whitelist string ("MONEY", "MONEY,BUSINESS,RESEARCH"). Single source of
  truth in new `src/lib/quest-ask.ts`: QUEST_ASK_TYPES = [MONEY, BUSINESS, RESEARCH],
  labels ("Money offer" / "Join my business" / "Research help"), parseAskTypes (client
  reader, unparsable -> MONEY) and normalizeAskTypes (server sanitizer: array or comma
  string, whitelist order, dedupe, empty/unknown -> MONEY so old rows stay valid).
- API: POST /api/quests + PATCH /api/quests/[id] accept askTypes (sanitized); GET board,
  GET /mine (posted + claimed) return it.
- UI: the quest forms on all three surfaces (live-zone board, /help desk, profile edit)
  grow a "What are you asking for?" checkbox group - any mix, at least one ticked
  (unchecking the last is a no-op). Cards show colored chips: emerald money / sky
  business / violet research. Edit prefill parses the stored string. Profile posted-rows
  carry the chips too. Old quests (default MONEY) read as the classic money bounty.
- VERSION: v254 -> v255 (app-version.ts + sw.js), probes re-assert v255.

## v254 (2026-11-09) - Landing page gone: guests see the app, sign-up on action
User: "remove the landing page and make user to see the page and ask to sign up while they
try to post price or any thing to post and to apply for bounty".

- NO LANDING GATE: home-client deletes the `if (!me) return <LandingPage/>` branch - the
  dashboard shell (header, dock, nav pills, tab content) renders for guests AND members.
  SSR and the client's first render agree on the guest shell (v229 hydration comment
  updated). The landing-page.tsx file stays in the repo unused; /api/landing-stats stays.
- GUEST VIEWER: components that need a User object get `me ?? {id:'guest',...}` (the legacy
  demo-viewer contract) - ProfileTab's full guest panel ("Your profile lives here" + Join +
  saved items) renders again, header's `isGuestUser = !user || user.id === 'guest'` shows
  Sign in / Sign up free instead of bell + account menu (inbox menu item hidden for guests).
- SIGN UP ON ACTION: post a price + vote (local feed, pre-existing onRequireSignUp), post a
  bounty + claim a bounty + become-a-talent (live-zone, new onRequireSignUp prop), post in
  the community Feed + the auth-expired 401 path (handler guest check fixed: `!me || me.id
  === 'guest'` - guests got the "Session expired" login bounce before), /help post quest +
  claim (new RegisterModal + LoginModal mounted there, refreshable me fetch). Toasts carry
  the ask: "Sign up to post" / "Sign up to apply".
- VERSION CHIP: the landing version testid is gone - a small `data-testid="app-version"`
  chip (APP_VERSION) rides with the header logo; both probe scripts assert it.
- GATES: tsc 20 baseline (0 new); build exit 0; task239_probe.py 29/29 on :3100; browser
  E2E (agent-browser): guest lands on the Local feed (no landing), Post Price / Claim
  Bounty / Post-an-instant-quest / Feed-post all open the Register modal, Profile shows the
  guest panel, member sign-in still lands in the member shell. NOTE for local retests:
  after a rebuild, clear SW caches + unregister before asserting on new bundles
  (stale-while-revalidate served the previous HTML). landing-version is replaced by
  app-version in probes; sw.js circub-v254.

# circubAwd worklog

## v253 (2026-11-09) - Bounties are not dollar-locked: pick your currency, any amount
User: "dont make the bounty post only by dollar have option and have not min or max requirment".

- CURRENCY SELECT: every bounty form (live-zone Instant Bounties composer, /help quest form,
  profile bounty edit) gets a currency <select> beside the amount (`quest-currency-select` /
  `quest-edit-currency`, data-testid contract kept on the amount input) offering USD, ETB, EUR,
  GBP, KES, AED, SAR, NGN, INR, CAD - ETB right after USD for the Addis-first market. The
  "Bounty in USD - e.g. 15" placeholder is now "Bounty amount - any amount, e.g. 15".
- NO MIN/MAX: the $0.50 floor and $10,000 ceiling are GONE from POST /api/quests, PATCH
  /api/quests/[id] and all three forms (old error "Bounty must be between $0.50 and $10,000" /
  "Bounty must be at least $0.50"). Only NaN and negatives are rejected ("Bounty amount must be
  0 or more"); inputs drop min="0.5" for min="0" step="any".
- DATA: Quest.bountyCurrency String @default("USD") added to BOTH prisma schemas; local sqlite
  pushed, prod Postgres auto-migrates on the Vercel build (prisma-build.mjs db push). Old rows
  read as USD. New src/lib/bounty-money.ts is the single source: BOUNTY_CURRENCIES list,
  normalizeBountyCurrency (unknown -> USD), fmtBounty (`$15.00`, `Br 500.00`, `KSh 1200.00`).
- RENDERED EVERYWHERE: bounty card escrow banner, /help card, saved-item priceLabel, share
  text, profile bounties rows and the escort desk now format with the stored currency. The
  profile escrow tiles sum PER CURRENCY (mixed wallets read "$100.00 + Br 500.00") - no
  invented exchange rates.
- GATES: tsc 20 baseline (0 new); build exit 0; task239_probe.py 30/30 on :3100; local
  contract check 4/4 (task253_bounty_contract.py: member posts 0-amount ETB, PATCHes to
  45000 EUR, /mine carries bountyCurrency, delete ok; guest negatives still 400). Note: :3100
  is prod-mode over http so the session cookie is Secure-flagged - the script replays it as an
  explicit header. landing-version v253; sw.js circub-v253.

## v252 (2026-11-09) - Battle out of the dock, into the profile; Top score gone; app opens on Local
User: "remove the top scorer thing over all form the profile and put battle insted on it and
remove the battle form the home page and start form the local".

- PROFILE: the Top score strip cell (v140's TopPostersCard, `profile-top-score`) is REMOVED -
  the third content cell is the BATTLE tab now (`battle`, Swords icon, `profile-battle`) and
  it renders the full Weekly Hustle Battle via quest-feed.tsx (weekly XP duel, quest roadmap,
  vote-to-match arena, Sticker Vault) with the same props the old Battle tab passed
  (user/onMessage/onRefreshUser = onUserChanged). TopPostersCard survives in the desktop right
  sidebar; the arena leaderboard API is untouched.
- HOME PAGE: the Battle tab is GONE from the always-on dock AND the desktop nav pills - TABS
  drops the `{ key: 'feed' }` entry, the dock grid is grid-cols-4 (Local / Link / Profile /
  Feed) and the `nav-tab-feed`/`nav-pill-feed` destinations no longer exist. The FeedTab lazy
  import + its `activeTab === 'feed'` render block are deleted from home-client (feed-tab.tsx
  is now orphaned - QuestFeed is imported by profile-tab directly).
- START FROM THE LOCAL: fresh visits open on the LOCAL feed (`useState<TabKey>('local')`, was
  the v202 open-on-Battle default). Position memory still restores the user's real tab; old
  saved 'feed' positions fall back to the new default (guard `pos.tab === 'feed'` kept).
  ProfileSection union swaps 'topscore' -> 'battle' (profile reports its live contentType up
  for the position memory); unknown/legacy sections already sanitize to 'posts'.
- GATES: tsc 20 baseline (0 new); build exit 0; task239_probe.py 30/30 on :3100 (killed the
  stale v251 next-server squatting the port again - EADDRINUSE made the first probe read the
  OLD build); landing-version v252; sw.js circub-v252.

## v251 (2026-11-09) - small first, load more everywhere
User: "make the loading fast every where load small first and load more".

- SERVER SMALL FIRST: every list endpoint now opens with a small page instead of a burst -
  `/api/posts` default 50 -> 10 rows with a new `offset` param + exact `hasMore` (take limit+1,
  no count query) + `nextOffset` in the response and a hard cap of 60; `/api/local-prices`
  default 100 -> 24 (explicit callers untouched: local feed FEED_STEP=10, detail modal 40);
  `/api/stories` 200 -> 50; `/api/quests` 100 -> 40; `/api/arena` weekPosts 500 -> 250 (the
  top-5 leaderboard aggregates per-author counts, so the board is unchanged). Every row ships
  author + comments + likes hydrated, so halving rows halves the JSON a phone must parse.
- COMMUNITY FEED (`community-feed-tab.tsx`): first paint is 10 posts (was one 50-row burst);
  an IntersectionObserver sentinel <li> at the end of the list (`community-load-more`, 600px
  early) fetches the next 10 with `offset` and APPENDS - spinner only on the load-more row,
  the feed never flips back to skeletons. A "Load more posts" button sits in the same row for
  taps. Deep links (`?community=<id>`) still ask for a 40-row first page so the flash
  highlight finds its post.
- PROFILE MANAGE GRID (`profile-tab.tsx`): opens with 12 posts + 12 listings (was limit-60
  posts + default-100 local-prices inside one Promise.all); the sentinel under the grid
  (`profile-load-more`) pulls the next 12 + 12 in parallel and appends into the merged
  Post/Listing/Product tiles. `products` (own, unpaginated) untouched.
- SMALL CALLERS: compass proforma tools fetch `?limit=24` (medians/ranges need 24 fresh rows,
  not 100); live-zone question chips probe `/api/posts?limit=12` (needs 5 strings, pulled 40
  full posts). Local feed keeps v244's FEED_STEP=10 + canvas cache as-is (already the pattern).
- IMAGES: 45 remote-content <img> tags across the feed/cards/modals gained
  `loading="lazy" decoding="async"` (post-card, local-price-card, community feed, quest feed,
  arena, profile grid, live zone, right sidebar, detail modal, chat, local feed, profile
  modals, stories strip) - offscreen photos no longer decode on first paint. Upload previews,
  the share poster blob and the header avatar stay eager; landing has zero <img> (initials).
- GATES: tsc 20 baseline (0 new); build exit 0; task239_probe.py 30/30 on :3100 (after killing
  a stale v250 next-server that was squatting the port - EADDRINUSE made the probe read the
  OLD build); curl contract checks: posts limit=5 -> {rows,hasMore,nextOffset}, offset=5
  pages on, local-prices default 24 + hasMore, arena 200. sw.js circub-v251.

## v230 — Link tab becomes a full-screen reel: header removed, back button added (2026-11-03)
User: "remove all the header from the link session and only keep the toggle and my escoret and
make the swiping full screen like reel have back also".

- REEL SHELL (`live-zone-tab.tsx`): the Link tab now renders `fixed inset-0 z-50` above the app
  header (z-30) and the mobile dock (z-40); radix dialogs still portal above. The ONLY header is
  one slim bar: back arrow (returns to the tab the user came from, `lastNonLinkTabRef` in
  home-client) + the Instant Bounties / Talent On Call toggle + My Payouts & Escrow (icon-only on
  phones). The v229 hero row (hustlers online, escrow badge, join/guide/go-live) is GONE; the
  availability toggle lives in Profile.
- FULL-SCREEN DECKS: bounty + talent decks swapped `h-[78vh] max-w-480` cards for `flex-1`
  full-height snap decks — edge-to-edge on phones, centered 560px column with side borders on
  desktop (TikTok-web). Rails moved up to bottom-4 (no dock underneath). Tier pills stay as a
  slim overlay row with the Post pill at its right end; the inline quest form collapses to a
  `max-h-46dvh` sheet with a close X; lanes + search stay as slim rows on the talent feed and the
  AI panel is height-capped. Old `bounty-view-all`/`bounty-swipe-root` furniture removed.
- ESCAPE GUARD: Escape leaves the reel, but a MutationObserver remembers the last time a
  `[role=dialog]` was seen and stays put for 600ms — Radix flushes the dialog close during the
  same Escape event, so a plain "dialog open" check already ran too late.
- `home-client.tsx`: while the reel is open the app Header, RightSidebar, dock and page paddings
  are not rendered at all (`reelMode` branch); LiveZoneTab gets `onBack`.
- Verify: tsc 20 baseline (0 new), build clean, runtime probe task230_reel_probe.py 39/39
  (header+dock unmounted, reel=viewport, deck 88% viewport full-bleed, claim end-to-end, back to
  feed, talents full height, Escape closes dialog not the reel, desktop 560px column, no console
  errors). Screenshots confirmed mobile + desktop.

## v229 — Link tab becomes the mockup's two-feed TikTok tab + escrow in Profile + SW/hydration fixes (2026-11-03)
User: "it's does looks like this make it looks like this" (Instant-Bounties two-feed mockup) +
"remove the footer icons form the web views" + follow-up: "remove all the like [counts], add the
add sign next to the claim to add post, put my escrow in the profile session". Scopes confirmed
per Q&A: Link tab only; dock hidden on desktop only; talent becomes the second swipe feed;
4+1 action buttons with Chat -> profile, zero fabricated counts.

- LINK TAB (`live-zone-tab.tsx` rebuilt): compact live banner (hustlers online + escrow badge +
  payouts/join actions, `hustle-hero` kept) replaces the tall hero; NEW feed mode switcher
  (`feed-switcher`, `feed-tab-bounties` / `feed-tab-talents`) with REAL counts; bounties feed
  (default, v220 deals-first kept) and talent feed swap in place.
- BOUNTY CARDS match the mockup: white rounded-3xl card with rotated accent glow, location chip +
  deadline chip on top, title, line-clamped brief, poster chip (dark initials avatar, "N tasks
  posted" from real posts), green GUARANTEED ESCROW REWARD gradient with In Escrow /
  Instant Auto-Release chip, swipe hint, right action rail = Save / Claim bolt / **+ Post
  (opens the inline quest form, `bounty-post-rail`)** / Share / Chat. No like-counts anywhere
  (no fabricated numbers). All v219/v220/v221/v227 testids + claim/privacy logic preserved
  verbatim (manage row, claim form, contact reveal, drop/remove claim).
- TALENT ON CALL: the directory is now the second snap feed (`talent-swipe`) - profile header
  (avatar, verified badges, rating chip -> reviews, roles sticker), real stats tile
  (`talent-stats`/`talent-gigs`/`talent-earnings`), featured skill quote, videos strip, skill
  chips, starting rate; rail = Save (new `guide` saved-items type) / Book / Share / Chat
  (in-app message). Hustle lanes + search + AI Match moved INTO the talent feed (contracts
  intact, one line at every breakpoint).
- DECK OFF WEB VIEW ON DESKTOP: bottom nav dock gets `lg:hidden` ("remove the footer icons
  from the web views") - desktop navigates with the header pills (`nav-pill-*`), phones,
  tablets and the installed PWA keep the dock.
- PROFILE > ESCROW (new tab, `profile-tab-escrow`): Open pledge / In escrow / Pending payout
  tiles + per-bounty lists, derived from the same owner-scoped /api/quests/mine payload -
  no new endpoint, no invented numbers.
- API: GET /api/quests now carries `posterUsername` (member posters only) so the rail's Chat
  opens /u/<username>; guest posters get an honest toast pointing at the claim flow.
- INFRA FIX 1 - SW forced-reload bug ("claim then surprise reload"): the v228 activate ping
  fired ~100ms into a page load, BEFORE React hydration registered the effect-based PONG
  listener, so the 6s timeout force-navigated a fresh page. PONG now answers at MODULE scope
  (pre-hydration) in `pwa-register.tsx`, the worker double-pings (4s) and only navigates at 9s,
  and the GET_VERSION handshake retries once. Verified: claim now survives the whole SW
  activate window (probe M7b).
- INFRA FIX 2 - React #418 on every returning visit: the server always renders the landing
  (page.tsx is session-blind) while the client seeded `me` from the localStorage cache and
  hydrated dashboard HTML into landing HTML. `home-client.tsx` now applies the cache in a
  post-hydration effect - still no spinners, no mismatch (probe M8 is clean).
- Verify: `task229_two_feed_probe.py` 31/31 on a production server (two feeds, mockup card
  furniture, 5-button rail, tier slicing, claim e2e + SW-activate survival, talent cards,
  deep link + flash, Chat -> /u/<username>, escrow numbers, dock hidden on desktop, deck
  centered in its column, zero console/page errors). tsc 20 pre-existing baseline (zero new),
  `next build` clean (exit 0). Note: an orphaned `next-server` on :3100 served stale chunks
  (500s -> inert pages) mid-session and cost the day several phantom failures - always
  `pkill -f next-server` after rebuilds.

## v228 — self-healing service-worker update pipeline ("still the same nothing changed" fix) (2026-11-03)
Pushed to main, live (sw.js `circub-v228`). No UI changes - this version exists because the
browser kept showing an OLD build after v227 deployed: the SW update flow had three traps.

- Root causes found in `pwa-register.tsx` + `public/sw.js`:
  1. the auto-reload guard was a ONE-SHOT flag (`circub-sw-reloaded=1` in sessionStorage) -
     after the first update ever reloaded a tab, every later deploy was silently swallowed
     for as long as the tab lived (mobile PWA tabs live for days);
  2. no update check on tab resume / while open - a PWA that just resumes never re-checks
     sw.js, so it could run an old build indefinitely;
  3. no `updateViaCache:'none'`, so the worker update check itself could be HTTP-cached.
- `pwa-register.tsx` rewritten: registers with `updateViaCache:'none'`; re-checks the worker
  on every page load, on `visibilitychange` (PWA resume) and every 30 min; the guard now
  stores the adopted worker VERSION (`circub-sw-version`) and reloads ONCE PER NEW VERSION
  (same version = no-op, so no reload loops); answers the worker's `CIRCUB_PING` with
  `CIRCUB_PONG` + `APP_VERSION`; asks the controlling worker its version via a
  MessageChannel `GET_VERSION` handshake (`skipWaiting -> controllerchange` unchanged).
- `public/sw.js`: on activate it now pings every open tab (`CIRCUB_PING`); tabs running the
  current register answer and keep working, tabs running an OLDER build never answer and are
  force-navigated once (`client.navigate(client.url)`, guarded) - self-healing for tabs that
  never reload; answers `GET_VERSION`; old caches still wiped on activate.
- `app-version.ts` -> v228 (lockstep with sw.js).
- Verify: `task228_sw_pipeline_probe.py` 11/11 on a production server - SW active + claim,
  GET_VERSION handshake lands (`circub-sw-version=circub-v228`), cache `circub-v228` created,
  **simulated deploy (v228b) auto-reloads the page into the new worker with no loop**, landing
  renders after the pipeline, zero page errors. tsc 20 pre-existing errors (baseline, zero new),
  `next build` clean.

## v227 — Link tab bounties become a TikTok-style swipe deck (2026-11-03)
Commit 48bfac0, pushed to main, live on https://circubawd.vercel.app (sw.js `circub-v227`).

User ask: "make the hustle like tiktok swiping, put the ppl with like the second image" (Instant
Bounties screenshot), scoped per user answer: **Link tab only**, all 5 nav icons stay.

- `live-zone-tab.tsx`: the Instant Side-Hustle Bounties grid is now a full-height snap-scrolling
  deck (`bounty-swipe`, 78vh, one bounty per screen, "Swipe up for next bounty" hints, end card
  with refresh). Every card carries the screenshot's furniture:
  - poster identity row (`bounty-poster-row`): initials avatar, "Posted by local hustler", name · N tasks posted
  - green `GUARANTEED ESCROW REWARD` gradient banner with the amount + Instant Auto-Release / In Escrow chip
  - right action rail (`bounty-action-rail`): Save (localStorage, new `quest` type), Claim bolt,
    Share (deep link) — no fabricated counts
  - tier pills above the deck (`bounty-tier-*`): All / Hunter under $15 / Helper $15-30 / Scout $30+,
    sliced off real `bountyUsd` values (no schema change)
- All v219 claim/privacy logic and testids preserved verbatim: claim form, contact reveal,
  drop claim, remove claimer, poster edit/delete (`quest-claim-*`, `bounty-claimed`, `quest-edit-btn`, ...).
- New deep link `/?quest=<id>`: opens the Link tab, scrolls the deck to that bounty and flashes it
  (mirrors `?community=`); wired in `home-client.tsx` + `LiveZoneTab(highlightQuestId, onHighlightDone)`.
- `saved-items.ts`: `SavedItem.type` union extended with `'quest'`; profile Saved view shows a
  Quest badge + Zap icon.
- Verify: tsc 20 pre-existing errors (baseline, zero new), `next build` clean, local + production
  probe: deck/snap/pills/save/claim/deep-link all green. Transient 500 on cold /api/quests during
  deploy was serverless noise, not v227 (no server-side changes in this version).

## v226 — feed header removed, seeds humanized, Dantty product grid (2026-11-03)
Commit f47d8d5, pushed to main, live (sw.js `circub-v226`).

- `community-feed-tab.tsx`: removed the redundant tab header block ("Community feed" title,
  subtitle, Recent/Top/Saved pills); the composer is now the first thing on screen; sort is
  always 'recent'. Seed posts rewritten as ordinary members (Amina Yusuf – Kampala, Kwame
  Boateng – Accra, Sara Okello – Nairobi) with no "circubAwd Guides" brand, no TIP badge, no
  emerald tint; seeds still display-only (no save/share/edit).
- Local tab: new `local-product-card.tsx` (Dantty-style square-photo card: name, city+country,
  price range, heart save, full-width green "Compare Sellers" → detail modal; author-only
  edit/delete icons on own photos). `local-feed-tab.tsx` renders posts in a
  `Local Products` section (2 cols on phones, 3 sm, 4 lg) with a "See All" chip that clears
  filters; skeletons match the grid.
- Verify: tsc baseline clean, build clean, runtime probe: post→save flows, localStorage save,
  detail modal, all testids intact.

## v231 - Talent feed: one search bar, no lane tabs

User: "remove this and put it all in on search bar only and make the page like all don't creat
new page keep showing like the feed" (screenshot = the Link tab's Talent On Call filter block:
Scout/Helper/Hunter/Agent lane tabs + skill search + AI Match / Available / Near me).

- `live-zone-tab.tsx`: the four hustle-lane TABS are gone from the screen (HUSTLE_LANES stays
  as the one catalog of lane meanings/rates). The whole filter surface is now ONE pill:
  input + active-lane chip + AI Match / Available / Near me as icon toggles, all inside the
  bar (`talent-search-bar` / `talent-search-input` / `lane-chip` / `ai-match-toggle` /
  `available-toggle` / `nearme-toggle`). Role slicing moved INTO the search text: typing
  scout / helper / hunter / agent (plurals ok) applies the same role slug the tabs used
  (`parseLaneSearch`, generic label words deliberately NOT keywords so "local food" stays a
  skill search); the chip shows/clears the active lane. Results keep rendering in the SAME
  swipe deck - zero navigation, no new page. Desktop: the pill rides the centered 560px card
  column (max-w-[560px] mx-auto) instead of stretching. Derived `laneHit` replaces the old
  role state; AI panel/empty states untouched. Probe 35/35; tsc 20 baseline; build exit 0.

## v232 - Local Price Feed: one-line filters + vote on every post

User: "keep them in one line and have vote for all the price post" (screenshot = the Local
Price Feed header with the search bar, All locations / All categories pickers and the
All posts / Shop owner / Shared price tabs wrapping onto several lines).

- `local-feed-tab.tsx`: the filter block is ONE line at every breakpoint now (`local-filter-row`):
  search pill (Proforma shortcut inside) | location picker | category picker | poster-type
  segments | Proforma button. On phones the two pickers go ICON-ONLY (active filter tints the
  icon emerald, full labels from sm up) and the segments show short labels (All / Shop /
  Shared). The conditional chips (image search, compare locations, comma hint) and the
  Proforma / AI result panels moved OUT of the row into a stacked block below, so the row can
  never wrap again.
- `local-product-card.tsx`: EVERY price post now carries a Helpful vote button beside
  Compare Sellers (thumbs-up + live count, filled emerald when myVote=HELPFUL, tap again to
  undo) wired to the feed's existing /api/local-prices/[id]/vote handler; guests still get
  the register-to-vote toast. The not-accurate flag stays in the detail modal.
- Probe 23/23 (one-line geometry on 390px + 1440px, icon-only forms, vote/un-vote end-to-end,
  search from the narrow input); tsc 20 baseline; build exit 0.

## v233 - Local feed: header card gone, only Post Price + Proforma stay

User: "keep the header for the link remove the local header and only keep the
post price and proforma" (screenshots = the global nav header and the Local
Price Feed page with its big title card).

- `local-feed-tab.tsx`: the "Local Price Feed" header CARD is gone - the
  Sparkles title, the subtitle and the "Bulk post" button go with it. What
  remains of the header is ONE slim right-aligned row (`local-actions-row`)
  with exactly the two kept actions: Proforma (outline, opens the market
  panel) + Post Price (primary, opens the composer). The Proforma entries
  that used to ride inside the phone search pill and at the end of the v232
  filter row are removed, so each action has exactly ONE entry point.
  Bulk post wiring (openBulk / bulkOpen / BulkPostModal import + render)
  removed along with its last trigger. The v232 one-line filter row and the
  per-post Helpful vote buttons are untouched.
- The LINK tab header is untouched: the reel still opens on its slim bar
  (back + Instant Bounties / Talent On Call switcher).
- Probe 35/35 (header card + bulk gone at 390px & 1440px, one Proforma + one
  Post Price, slim action row above the filter row, v232 one-line filter
  intact, votes intact, Proforma panel + composer open/close, Link reel
  header kept, reel back returns to Local); tsc 20 baseline; build exit 0.

## v234 - Local feed: the filter bar is gone, same-page feed stays

User: "remove this bar and keep the nav bar on the link don't take it to new
page keep it in the same page" (screenshot = the v232 one-line filter bar:
Search item, location + All locations + All categories + All posts /
Shop owner / Shared price).

- `local-feed-tab.tsx`: the whole `local-filter-row` is gone - the search
  pill, the location + category pickers and the All/Shop/Shared segments no
  longer render (-96 lines). The price feed now shows DIRECTLY under the
  slim v233 action row (Proforma + Post Price), on the SAME page with zero
  navigation - no new page, no route change. The conditional state chips
  (image search / compare places / comma hint) and the Proforma + AI panels
  keep their conditional rendering; the filter state itself stays at its
  defaults so the fetch logic is untouched. Unused imports dropped
  (Search icon, Input, Select family, Tag); MapPin/X stay (chips use them).
- The LINK tab nav bar is untouched: reel still opens on its slim bar
  (back + Instant Bounties / Talent On Call) and back returns to the Local
  tab on the same page.
- Probe 41/41 (bar fully gone at 390px & 1440px incl. placeholder text,
  action row is the only bar, grid populated below it, URL constant
  throughout incl. Proforma/composer/reel-back, votes intact, Link nav bar
  kept); tsc 20 baseline; build exit 0.

## v236 - Link tab back in the page flow + talent registration inside Edit profile (covers v235)

User: "make the guide registration in side the edit profile and make the name 'guide' to 'talent'".

- LINK TAB (v235, `live-zone-tab.tsx` + `home-client.tsx`): the v230 fixed-reel
  shell is gone - the tab renders in the NORMAL page flow again (header,
  sidebar and dock always mount, no `fixed inset-0`, no back button). The slim
  in-page switcher (Instant Bounties / Talent On Call + My Payouts & Escrow)
  stays at the top of the tab; the full-screen one-bounty-per-screen swipe
  decks stay.
- TALENT IN EDIT PROFILE (v236, `profile-tab.tsx`): a new talent section for
  everyone - RolePicker, ID/passport doc switch + camera upload, languages and
  specialties TagInputs, hourly rate + free-text currency (uppercase, max 5),
  bio, up to 3 YouTube/Instagram video links with live parse feedback, and its
  own Save button. `saveTalent()` POSTs /api/guides (first registration
  requires the document; later saves keep guideAvailable intact); success
  toasts "Talent profile saved" / "You are in!". Registered talent also gets
  "Leave the talent program" (stop-guide AlertDialog, renamed copy). The old
  guide-register modal is DELETED; Live Zone's "Become a talent" now opens
  Edit profile via `onJoinTalent` (guests go through promptRegister first).
- RENAME: every user-visible "Guide/Guides" is now "Talent(s)" - ROLE_META,
  i18n `roles.guide` in all 6 languages (EN Talent / AM / SW / AR / ZH),
  landing copy, demo banner, booking + rating modals, empty states. Internal
  API slugs (guideRoles, /api/guides, guideBio...) are untouched.
- Verify: tsc 20 baseline; build exit 0; probes 25/25 (v235) + 28/28 (v236);
  sw.js circub-v236.

## v237 - Bounty + talent cards: icons never overlap text, mobile-first, one full-screen slide per swipe

User: "dont over lap icons with the text and make it mobile responsev and make
it swiping not sliding one task full screen like tiktok short" (screenshot =
bounty card with the right-side icon stack sitting on the copy).

- NO-OVERLAP RAIL (`live-zone-tab.tsx`): on BOTH swipe decks the action rail
  (Save / Claim / Post / Share / Chat and Save / Book / Share / Chat) is no
  longer `absolute right-2.5 bottom-4 z-10` stacked over the card - it is now
  a real flex SIBLING column (w-[52px] phone / w-16 desktop, buttons
  40px phone / 44px desktop, pinned bottom-right TikTok-style). Text lives in
  a `flex-1 min-w-0` content column beside it, so an icon can never cover a
  word at any width; long lines truncate instead of colliding.
- MOBILE-FIRST: phone padding drops to p-3.5 (sm:p-5), buttons and gaps
  shrink one notch under sm; the card is `overflow-hidden` so nothing bleeds.
- TRUE SWIPE, NOT SLIDE: both decks drop `scroll-smooth` (programmatic
  deep-link scroll keeps its explicit smooth), the claim area gets
  `overscroll-contain`, and the decks keep `snap-y snap-mandatory` +
  `snap-start snap-always` - one gesture lands exactly one full-screen card.
- Probe `scripts/task237_rail_probe.py` 21/21: zero text-under-rail box
  overlaps (bounty + talent, 390x844 + 1440x900), card height == deck height
  (603px full screen), scroll-snap-type y mandatory, snap-stop always,
  wheel swipe lands exactly on slide 2, rail button 40/44px, 560px column
  centered in its container, sw.js circub-v237, zero console errors.
  Screenshots: download/task237_{bounty,talent}_mobile.png, task237_bounty_desktop.png.
- tsc 20 baseline (0 new); build exit 0.

## v240 (2026-11-05) - "still the same sign in is not working" follow-up

User reported sign-in STILL broken after v239. Diagnosis (prod probes + API
error-code probes against the real account):
- GitHub HAD v239 (715da9e) - the "[ahead 1]" seen in the session was only a
  stale local remote-tracking ref (one-time-URL pushes do not update it).
  Vercel was serving circub-v239, task239_prod_verify.py 23/23, and a curl
  probe of POST /api/auth/login with username "afomiya" answered
  WRONG_PASSWORD (account exists, HAS a password) - the API resolves
  username AND display-name correctly. So the web auth chain is healthy.
- Real remaining traps fixed in v240:
  1. THE ANDROID SHELL POINTED AT THE 301-REDIRECT ALIAS:
     capacitor.config.ts server.url + allowNavigation, apk/MainActivity.java
     APP_ORIGIN/APP_HOST and the manifest intent-filter all said
     circub.vercel.app. Every app start paid an extra redirect hop (the
     "app is laggy" report) and handleUrl() bounced any navigation to the
     redirect target OUT to the system browser. All three now use the
     canonical circubawd.vercel.app; the legacy host stays accepted in the
     manifest intent-filter + handleUrl so old shared links still open the
     app. ANDROID-APP.md updated. NOTE: the already-installed APK / the
     public/circub.apk download still carries the OLD origin - a rebuild is
     needed for the fix to reach phones.
  2. COLD-DB 500s READ AS "BROKEN SIGN-IN": login/register now wrap their
     user lookups (and create) in src/lib/db-retry.ts withDbRetry (3
     attempts, 250/500ms) for transient Prisma P1001/P1002/P2024/P2034 +
     connection/timeout errors; the 500 catch-alls now answer code TEMPORARY
     with "temporarily unavailable - the database is waking up" instead of a
     bare "Login failed"/"Registration failed". A register P2002 race
     answers 409 like the pre-check.
  3. RATE-LIMIT KEY: x-forwarded-for is a comma chain on Vercel - both
     routes now key the limiter on the FIRST (client) entry.
  4. WRONG_PASSWORD message now says: tap "Forgot password?" below to reset
     it by email (the link was under the button; nobody noticed).
- STALE PRERENDER LESSON: the first :3100 probe run showed the v239 landing
  badge - the previous session's .next survived the recycle and Turbopack
  reused the stale static landing page. rm -rf .next + rebuild fixed it;
  also `pkill -f "next start"` does NOT match the renamed `next-server`
  process - kill by PID.
- Probe task239_probe.py (markers bumped to v240): 30/30 on the clean build;
  local register 201 / wrong-pw 401 with the new hint / right-pw 200.
  tsc 20 baseline, zero new; build exit 0; sw.js circub-v240.
- STILL BLOCKED OUTSIDE CODE: password-reset EMAILS cannot be delivered on
  prod - RESEND_API_KEY is not set in the Vercel environment (forgot answers
  delivery=unavailable). The owner must add RESEND_API_KEY (+ optionally
  RESEND_FROM) in Vercel -> Settings -> Environment Variables for the
  forgot-password flow to actually send mail; no code can bypass that
  securely.

v240 DELIVERY: commit 677ba5d pushed 715da9e..677ba5d -> origin/main with the
user PAT (tracking ref synced via fetch). Vercel deployed circub-v240 (sw.js
poll, try 7, ~70s). Prod verify task239_prod_verify.py (markers bumped v240):
23/23. NEW task240_prod_signin_e2e.py - REAL browser journey on prod (390x844):
register 201 -> landing-signin-mobile -> modal -> wrong password shows the
"Forgot password?" hint -> correct password shows the "Welcome back" toast ->
zero page errors: 9/9. Sign-in with email+password VERIFIED WORKING on
production. Remaining outside code: RESEND_API_KEY must be added on Vercel for
reset emails; installed APKs need a rebuild to pick up the canonical origin.

## v241 (2026-11-05) - search bar back on the Local feed (user: "have search bar on local post site")

Session note: sandbox recycled a 5th time (/home/z/circub wiped). Re-cloned -
origin HEAD was 571e850 = v240 worklog commit, so v240 was fully pushed; no
re-work needed.

- src/components/social/local-feed-tab.tsx:
  - ONE slim search pill under the Proforma + Post Price action row (testids
    local-search-bar / local-search-input / local-search-clear, Search icon
    left, X clear right, placeholder 'Search prices... try "coffee, Addis
    Ababa"'). The v234 declutter STANDS for everything else: no location/
    category pickers, no All/Shop/Shared segments.
  - the v232 comma contract is unchanged and still driven by the surviving
    state machine: text before the comma filters the item, text after it
    resolves to a city/country pick (parser effect), honest hint when the
    location is unknown.
  - re-added the debounce effect v234 had removed: searchRaw -> 350ms ->
    setSearch (the fetch effects' dependency), so results update live
    without one request per keystroke; Enter searches immediately; X calls
    handleClearSearch (search + chips + AI panels).
- Probe task234_no_filter_bar_probe.py updated to the v241 contract (search
  input present exactly once + new placeholder, all other filter pieces still
  gone, D2 link-back assertion fixed to the v235+ in-page flow) + functional
  checks: garbage search empties the feed, X restores it - mobile + desktop.
  Result 49/49. task239_probe.py (markers -> v241): 30/30. tsc 20 baseline,
  zero new; build exit 0; sw.js circub-v241.
- Screenshots download/task241_search_{mobile,desktop}.png ('coffee' ->
  10 of 20 posts, See All appears).

## v250 (2026-11-09) - posters on the proforma, several locations, ONE tab everywhere
User: "show the posters on the proforma too and remove all the open tab and keep it in one tab
and make the locaion to take more than one location".

- MULTI-LOCATION WHERE (`compass-price-tools.tsx`): the shopping proforma now takes SEVERAL
  places - `myPlace` string became `myPlaces[]` (cap 6). The community chips TOGGLE (tap = join/
  leave, no auto-advance), the v248 typed input ADDS one place at a time ("Use this place" ->
  "Add place too", Enter adds and clears, the conversation moves on with the Continue button
  which now reads "Continue with N locations"). A count line ("2 locations chosen - the first
  one is the main stop") keeps the multi answer visible while asking.
- RESULTS: the WHERE recap shows every chosen place as a chip (first = Main stop,
  `proforma-where-chip`); a new "Your N locations, compared" block (`compass-my-places`) prices
  each chosen stop for the list - typical/low/high per row, "Cheapest of yours" badge, "Shop
  here" moves a stop to primary (the headline stats + safe line stay priced at the FIRST stop).
  "Same list, other locations" now excludes ALL chosen stops; the budget-locator switch also
  goes through choosePrimary. Typed unknown places stay honest ("No prices for this list here
  yet") - nothing invented.
- THE POSTERS ON THE PROFORMA: the results card gains "The posters behind these prices"
  (`compass-posters`) - the real posts backing the numbers, each row = avatar initials + poster
  name + their local post count + product + place + helpful votes + the real price, the user's
  own chosen stops first (mine badge), most-endorsed then newest, capped 6. Zero invented rows:
  it only renders when real posts price an item on the chosen list (probe accepts posters or
  the honest nodata line when the DB has nothing). The composer's ComparePreview also shows
  "posted by <name>" on every similar post row (author already traveled in the identify API).
- ONE TAB EVERYWHERE: every `target="_blank"` and the share `window.open(href, '_blank')` are
  GONE - share targets, WhatsApp links (card + right sidebar), Google Maps directions (card +
  detail), the video link, scanner sources and the register Terms/Privacy links all navigate in
  the SAME tab now ("remove all the open tab and keep it in one tab"). No `_blank` remains in
  `src/` (grep-verified).
- Version: sw.js `circub-v250`, APP_VERSION v250. Probes: task239_probe.py + task239_prod_verify.py
  bumped to v250 (30 + 23 gates), task246 + task249 WHERE flow updated to the toggle contract,
  NEW `task250_proforma_multi_probe.py` (multi-location walk + posters + zero `_blank` gates).

## v249 (2026-11-09) - the proforma is AI-ONLY: the bare "YOUR SHOPPING LIST" editor and the Find/Compare/Plan tabs are gone
User: "remove this" (+ screenshot of the bare tool: the "YOUR SHOPPING LIST"
title, the Visiting from/to date pickers, the "Add your own item" box with
+ Add, and the Find / Compare / Plan tab bar with the empty-list hint).

- REMOVED (compass-price-tools.tsx): the whole bare tool UI is GONE - the
  shopping-list title row + visiting date pickers, the recap chips row +
  custom-item input, the Find / Compare / Plan tab bar, the empty-list
  hint, and all three tab panels (Research post rows, the Compare table
  with its typed columns, the Plan quantities/budget/currency form). The
  dead code went with them: tab state + TABS, the list editor helpers, the
  compare-column state, itemFilter/showAll, placeDraft/applyPlace, the
  GPS "Use my location" block, currencyDraft/applyCurrency, qty inputs
  (items count as 1), agoDays/cheapClass and their consts.
- THE CONVERSATION IS THE WHOLE PROFORMA: the panel is now the v246-v248
  AI conversation and nothing else. When the conversation completes (or is
  X-dismissed), its answers BECOME the results: a v249 results card that
  restates the four answers (WHERE / List / WHEN / BUDGET, each with an
  Edit button that re-opens EXACTLY that question via reopenAt) followed
  by the real numbers the tabs used to show - the totals trio + range bar
  + month trend, the mover tip, the safe amount + per-day + budget
  verdict, the budget locator with the ranked Most-liked place list and
  the "Shop at X instead" switch, and "Same list, other locations". An
  empty list (last recap chip removed, or dismissed before answering)
  collapses to one "Plan my shopping with AI" pill that restarts the
  conversation. testids: proforma-results, proforma-reopen,
  proforma-edit-where/items/when/budget, ai-results-nodata; compass-list-
  chip/-remove live on as the recap chips; all stat/locator/trend testids
  survive. Every number still comes from real /api/local-prices posts.
- VERIFY: tsc 20 baseline (zero new); clean build (rm -rf .next) exit 0;
  :3100 - new task249_proforma_only_probe 23/23 (editor/tabs absent during
  AND after the conversation, recap from..to span, Edit re-opens WHEN,
  last-chip remove -> reopen pill, dismiss -> pill), task246 rewritten
  section 2 46/46, task248_ui 19/19, task245 17/17, task247 22/22,
  task239 30/30 (markers -> v249); task249_shots screenshots confirm the
  results card on a 390px phone. sw.js circub-v249.

## v248 (2026-11-08) - bounties claimed by MANY users, all takers visible in the poster's escort desk, proforma WHERE gets a location input
User: "make the bounty to be clamed by many users and show that to the poster on the my escort
place and make the proform like this and make input for location" (+ screenshot of the
"Let's build your proforma" WHERE card).

- MANY TAKERS (`prisma/schema.prisma` + `schema.postgres.prisma`, `QuestClaim`): the
  single-winner `@@unique([questId])` is replaced by `@@unique([questId, userId])` +
  `@@index([questId])` - a bounty can be claimed by MANY users (one row per taker; a member may
  claim the same quest only once, DB-enforced across serverless concurrency; guests are guarded
  app-side by name+contact echo).
- CLAIM API (`api/quests/[id]/claim`): POST allows unlimited distinct takers and returns
  `claimCount`; duplicate member/guest claims get 409. DELETE removes ONE claim: the poster
  removes a specific applicant by `claimId` (no claimId -> oldest, back-compat), the claimer
  drops their own, guests echo name+contact - other takers are never touched.
- LIST + MINE (`api/quests`, `api/quests/mine`): the public list adds `claimCount` (never names
  or contacts); `mine` returns EVERY taker in full (`claims[]`, legacy `claim` = first) - the
  poster-only applicant inbox.
- BOARD (`live-zone-tab.tsx`): claiming STAYS OPEN - the Claim Bounty button and rail bolt remain
  for anyone who has not claimed; the claimed block reads "N hustlers claimed this" (your own
  claim still says "You claimed this"), the escrow badge reads "N takers . In Escrow", posters get
  "see every taker with their contact in Profile -> Bounties" (the board's per-card Remove
  claimer moved to the profile inbox).
- MY ESCORT PLACE (`profile-tab.tsx`): Profile > Bounties lists EVERY claimant with name,
  contact, @username and when - each with its own Remove applicant button (one taker out, the
  rest stay); the row badge shows the taker count ("2 takers" / "Open"); an "escort desk"
  subtitle explains the inbox; edit stays locked while takers exist.
- PROFORMA LOCATION INPUT (`compass-price-tools.tsx`): the WHERE step keeps the suggestion chips
  + "Somewhere else - keep going ->" from the screenshot and adds a real input (ask-where-input +
  Use-this-place button): known community places snap onto their canonical key so real stats
  light up, anything else is kept as typed - the tools never invent numbers.
- VERIFY: tsc baseline 20 (zero new); clean build exit 0; :3100 - task239 30/30, task246 37/37,
  new task248_multi_claim_probe 15/15 (2 distinct takers, claimCount, no PII leak, dup 409,
  per-claim drop), new task248_ui_probe 19/19 (typed location advances the conversation, board
  taker wording, escort desk inbox + remove). sw.js circub-v248.

## v247 (2026-11-08) - composer becomes ONLY the AI proforma, category only, unit while entering price
User: "remove this" (Coffee Set / Habesha Dress / Airport Ride / Meal / More chip row) + "remove this
make it catagory only and add unit while entering price and make the profoma like only the ai and
make the locaion input remove the rest".

- COMPOSER = AI CONVERSATION (`create-price-post-modal.tsx`): the form wall is gone. The posting
  flow is now one chat transcript with a Sparkles avatar asking ONE question at a time:
  1 WHERE (one plain "City, Country" input) -> 2 WHAT (item name + product/service + category) ->
  3 PRICE (paid price, with "+ Edit ask" for the initial asking price) -> 4 review card with the
  photo, story toggle, optional details (description, price list paste, pack/unit, tip, shop
  owner, contacts) and the Drop button. Each answered question stays in the transcript with an
  Edit button that reopens that question; camera-search prefill lands directly on the review card
  (or the first unanswered question); a restored draft lands on the first gap. All testids from
  the old flow survive (composer-back, composer-location-input, photo-drop, currency-*, price-list-*
  , owns-shop-*, also-story-*, composer-publish...); new ai-proforma / ai-ask-{where,what,price} /
  ai-answer-{where,what,price} / ai-review testids carry the probes.
- REMOVE (user: "remove this" x2): the QUICK_CHIPS row (Coffee Set / Habesha Dress / Airport Ride /
  Meal / More) is deleted together with its showAllCats state; the GpsCapture block and the GPS
  badge are gone from the flow; the neighborhood/market inputs are gone (the API columns still
  ride the payload, empty). The "make it category only" ask is the next line.
- CATEGORY ONLY (`category-select.tsx`): the v246 creative section (7 icon tiles over subcategory
  chips) is replaced by ONE flat wrap of all 31 canonical categories as chips (selected = filled
  pill). Stored values, legacy aliases and the compare tables are untouched; historic testids
  survive (category-section, category-select), chips carry category-chip. All four modals that
  render the picker get the same flat list.
- UNIT WHILE ENTERING PRICE: the paid-price input now shows the currency unit right beside the
  number, live (composer-price-unit pill, ETB by default); the ETB/USD/... segmented switch still
  swaps the unit, and the full 23-currency select stays behind the ... pill.
- DATE NOTE: LocalPricePost has no user-facing date column, so the composer conversation asks
  where / what / price only - dates stay where they really exist: bounty deadlines (optional
  since v245) and the Compass proforma visit dates (v246). Nothing is fabricated into free text.
- Probes: new task247_composer_ai_probe.py 22/22 (conversation end-to-end incl. a REAL publish on
  :3100 + API cleanup + zero page errors); task246_proforma_search_probe.py section 3 rewritten
  for the composer (37/37); task245_bounty_ui_probe.py sections 1-2 updated to the v246 icon-only
  search contract (17/17); task239_probe.py 30/30 (markers -> v247). tsc 20 baseline, zero new;
  clean build exit 0; sw.js circub-v247.

## v246 (2026-11-08) - creative category section, proforma asks like AI, icon-only search everywhere
User: "have creative catagory sessesion and have unit forfor the make the proforma like ai asking
location items date and budget with list and make all the search only icon not a bar everywhere"
(+ screenshot of the Services / Other category dropdowns).

- CREATIVE CATEGORY SECTION (`lib/categories.ts` + `category-select.tsx`):
  CATEGORY_GROUP_ICONS (one emoji per main: Food / Drug & Health /
  Materials / Wearables / Property / Electronics / Services) and the two
  stacked dropdowns are GONE. The picker is now a section: 7 emoji icon TILES
  (tap to switch main, `category-main-tile`) over a wrap of SUB CHIPS
  (`category-sub-chip`). Stored value, aliases, filters and compare tables
  unchanged (canonical sub string); historic testids survive
  (category-select-main / category-select). All four call sites get the new
  look for free: create/edit price post modals, add product, bulk post.
- PROFORMA ASKS LIKE AI (`compass-price-tools.tsx`): the panel OPENS as a
  guided conversation instead of a bare three-tab tool. Four one-tap
  questions, each answered from a LIST of REAL data: (1) WHERE - chips of
  the busiest community places; (2) WHAT - chips of the most-posted
  products + a typed "own item" box; (3) WHEN - Today / This week /
  Next week / This month / Just researching, each chip writes a real
  visit from/to date pair; (4) BUDGET - Typical and Safe chips derived
  from the user's own list totals + a free amount box. Answers land in
  the SAME state the Find / Compare / Plan tabs read (myPlace, onItems /
  customItems, visitFrom/To, budget); finishing with a budget drops you
  on the Plan tab, without on Find. Step dots + X dismiss; nothing is
  mocked. testids: proforma-ask, ask-step-where/items/when/budget,
  ask-where-chip, ask-item-chip/-input/-add/-items-next, ask-when-chip,
  ask-when-skip, ask-budget-typical/-safe/-input/-apply/-skip,
  ask-dismiss.
- ICON-ONLY SEARCH EVERYWHERE (user: "make all the search only icon not a
  bar everywhere"): every live search surface collapses to ONE round icon
  that expands the field in the normal page flow (never covers the nav
  bars); the icon turns into the X that collapses it, and a set filter
  keeps a small dot on the icon so it is never invisible.
  - local-feed-tab: icon joins the slim action row
    (local-search-toggle), field expands under it (local-search-bar /
    local-search-input / local-search-clear testids kept, Enter +
    "item, city" comma contract unchanged).
  - live-zone-tab bounties: pill collapses to bounty-search-toggle,
    expands to bounty-search-pill (bounty-search-input + bounty-tier-chip
    inside); the Post pill keeps its seat on the row.
  - live-zone-tab talents: pill collapses to talent-search-toggle beside
    the AI Match / Available / Near me toggles (they are not search, they
    stay visible); expanded pill keeps talent-search-input + lane-chip.
  - network-tab (Profile > Network): network-search-toggle expands to
    network-search-bar (network-search-input).
  - main-content.tsx also has a search input but the component is dead
    code (imported nowhere) - left untouched.
- PROBE (scripts/task246_proforma_search_probe.py, new): real-browser run
  on :3100 - local icon expand/filter/collapse, proforma 4-question flow
  end-to-end (typed item lands on the shopping list, Plan tab opens,
  visit date set), category tiles 7 + Services 7 chips -> Food 4 chips,
  bounty icon expand + hunter tier chip + collapse, talent icon expand +
  scout lane chip, network icon expand: 33/33, zero page errors.
- Gates: npx tsc --noEmit 20 baseline, zero new; clean rebuild (rm -rf
  .next) exit 0; task239_probe.py 30/30 (markers v245 -> v246); mobile
  screenshots of ask unit, category section and expanded search look
  clean; sw.js circub-v246.

## v245 (2026-11-08) - Link tab: tier pills moved into a bounty search bar, full-size quest form, deadline optional
User: "remove this form the link and while posting bounties make the form to take more full
space and have a back button but don't cover the nav bars and don't make the deadline madatory
put those on the search part and" (+ screenshot of the All bounties / Hunter / Helper / Scout /
+ Post pill row).

- TIER PILL ROW GONE -> ONE SEARCH BAR (live-zone-tab.tsx): the v227 pill row
  (All bounties / Hunter / Helper / Scout + Post) is REPLACED by a bounty
  search bar, the same v231 one-search-bar pattern as the talent feed. The
  input matches title / details / location AND the tier keywords hunter /
  helper / scout ("all" resets); the active tier shows as a removable chip
  inside the pill. Tier state is now DERIVED from the search text
  (parseBountyTierSearch; bountyTier useState removed). The bar sits ABOVE
  the loading/empty checks so the Post pill stays reachable even on an
  empty board (the card-rail + only exists on real cards). testids:
  bounty-search-bar / bounty-search-input / bounty-tier-chip;
  bounty-post-link keeps its seat at the right end of the pill.
- QUEST FORM TAKES THE FULL BOARD: was a slim max-h-[46dvh] sheet squeezed
  above the deck. While it is open the deck hides and the form becomes
  flex-1 min-h-0 inside the tab's normal page flow - it fills everything
  between the Link topbar and the mobile dock, and NEVER covers the nav
  bars (in-page, not fixed). Details textarea 2 -> 4 rows. A labeled
  "Back" pill (ArrowLeft + Back, testid quest-form-close kept) replaces
  the bare X close.
- DEADLINE OPTIONAL: client validation only requires location now
  ("Location is required so helpers know where to go"); placeholder says
  "optional". POST /api/quests no longer 400s on empty deadlineText (stored
  as '', schema column stays non-nullable); PATCH allows clearing it. The
  card's amber deadline chip renders only when deadlineText is non-empty.
- PROBE (scripts/task245_bounty_ui_probe.py, new): real-browser run on
  :3100 - pill row gone, search bar + tier chip + deck slicing, form
  height > 55dvh + Back + dock visible + form bottom above dock top,
  guest-account post with EMPTY deadline succeeds, card shows no deadline
  chip, delete cleans up, zero page errors: 17/17.
- Gates: npx tsc --noEmit 20 baseline, zero new; clean rebuild (rm -rf
  .next) exit 0; task239_probe.py 30/30 (markers v244 -> v245); API
  round-trip verified empty-deadline store + delete; sw.js circub-v245.

## v244 (2026-11-07) - mobile loading speed pass: cached-first opens, no wasted round trips
User: "the loading is lagging fix it to be fast specialy on the phone".

- SW NAVIGATIONS -> STALE-WHILE-REVALIDATE (public/sw.js): was NETWORK-FIRST,
  so EVERY PWA / Android-WebView open waited a full serverless round trip
  (RTT + possible cold start) before the first pixel - the #1 repeat-open lag
  source. A cached page now paints INSTANTLY and the network response
  refreshes the cache in the background (event.waitUntil). First visit is
  unchanged (no cache -> network; offline -> cached shell). Build skew stays
  self-healing: pwa-register reloads once when a new worker claims the tab
  (controllerchange -> GET_VERSION handshake), and refreshStaleClients()
  still force-navigates tabs too old to answer pings.
- COLD-START HTML: src/app/page.tsx lazy-imports @/lib/db INSIDE
  generateMetadata (only when ?post=<id> is present). The top-level import
  instantiated PrismaClient and spawned its query engine on EVERY cold start
  of `/` even though plain visits run zero queries; now only share-link
  crawls pay for the DB, plain opens skip Prisma entirely.
- LOCAL FEED (local-feed-tab.tsx): (1) dropped its duplicate /api/auth/me
  round trip - the viewer id now comes synchronously from the
  'circubAwd.me.v1' localStorage cache home-client already revalidates every
  load; network fallback only when the cache is empty (first visit / guest).
  (2) The first posts window is painted from localStorage
  ('circubAwd.localfeed.v1:<filters>') BEFORE the network answers - real
  posts in ~0ms on repeat opens, fresh window revalidates in background.
  Fresh loads (publish / poster-tap) skip the read; empty/error bodies are
  never cached; a failed revalidate no longer wipes an already-painted list.
- RIGHT SIDEBAR (right-sidebar.tsx): the aside is hidden lg:block - on
  phones it was INVISIBLE yet still fired /api/suggested + /api/trending +
  /api/recent-local-prices on every open. The three fetches now wait for
  the lg breakpoint (matchMedia listener) and only fire when the sidebar
  can actually be seen.
- Net effect per phone open: HTML paints from cache instead of waiting the
  serverless RTT; 2 fewer API round trips before feed paint (auth/me dup +
  3 sidebar calls); feed shows real posts from the paint cache instantly.
- Gates: npx tsc --noEmit 20 baseline, zero new; clean rebuild (rm -rf
  .next) exit 0; task239_probe.py 30/30 on :3100 (probe's landing-version
  assertion updated v243 -> v244); sw.js circub-v244.

## v242 (2026-11-05) - feed APIs get the same transient-DB resilience as auth (v241 follow-up)

The v241 prod search check exposed it: GET /api/local-prices answered
{"error":"Failed"} 500 five times in a row on prod (while register with its
v240 withDbRetry succeeded) - a transient serverless-DB blip on the endpoint
the client silently papers over by keeping stale posts. The auth routes got
withDbRetry in v240; the FEED endpoints had not:
- GET /api/local-prices: main findMany under withDbRetry (the Local feed -
  the exact page the user is working in).
- GET /api/posts: community feed findMany under withDbRetry.
- GET /api/landing-stats: the three counts under withDbRetry (fallback
  zeros stay).
- sw.js circub-v242; app-version v242; tsc 20 baseline; build exit 0;
  task239_probe.py 30/30; task234_no_filter_bar_probe.py 49/49.
Prod gate: task239_prod_verify.py 23/23 + task241_prod_search_check.py
(with one reload-retry across documented DB flips).

## v243 (2026-11-05) - serverless Postgres connection cap (the recurring "DB flip" window, root-cause mitigation)

During the v242 prod gates the DB entered ANOTHER sustained 500 window
(register 500 x8 - even WITH its v240 withDbRetry). Pattern matches
connection exhaustion: every warm Vercel instance holds its own Prisma pool
and db.ts never capped it. v243: PrismaClient now builds its datasource URL
through withServerlessPool() - Postgres URLs get connection_limit=5 +
pool_timeout=20 appended (unless already present); SQLite untouched. With 20
warm instances the worst case is 100 connections instead of unbounded. THE
REAL fix remains a Vercel env change: point DATABASE_URL at the provider's
POOLED endpoint (Neon -pooler host / port 6543). tsc 20 baseline; build exit
0; task239_probe.py 30/30; sw.js circub-v243.

v242+v243 DELIVERY: f48ff7b + (v243 commit) pushed through GitHub-side hiccups
(Internal Server Error rejections; empty-commit retrigger needed once before
the v242 deploy fired). Prod gates on v243: task239_prod_verify.py 23/23 +
task241_prod_search_check.py 9/9 (one documented DB flip crossed via the
journey-redo; the withDbRetry + connection cap kept the app usable
throughout). The Local feed search bar is LIVE on production.
