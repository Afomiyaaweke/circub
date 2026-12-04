'use client'

import { useState, useRef, useEffect } from 'react'
import { MapPin, Users, MessageSquare, Building2, LogOut, ChevronDown, UserCircle, Compass, Mail, Shield, FileText, UserX, Globe, HelpCircle } from 'lucide-react'
import { NotificationBell } from '@/components/social/notification-bell'
import { Button } from '@/components/ui/button'
import { PwaInstallButton } from '@/components/pwa-install-button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import { LANGUAGES, useLanguage } from '@/lib/i18n'
import type { TabKey, User } from '@/lib/types'
import { APP_VERSION } from '@/lib/app-version'

interface HeaderProps {
  activeTab: TabKey
  onTabChange: (tab: TabKey) => void
  onOpenMessages: () => void
  incomingInvitationsCount: number
  user: User | null
  onSignUp: () => void
  onLogin: () => void
  onLogout: () => void
  onEditProfile: () => void
  onOpenNetwork: () => void
  onDeactivateAccount: () => void
  onOpenPost?: (postId: string) => void
}

// v225: the community feed ("Feed") is a REAL TAB now - it joined the TABS
// list so the desktop pills AND the always-on bottom dock render it exactly
// like Local / Link / Profile. nav.messages carries the "Feed"
// label (the old separate Feed button is gone - no more double entries).
// v252: the Battle tab is GONE from the dock + desktop pills (user: "remove
// the battle form the home page") - the Weekly Hustle Battle lives in the
// PROFILE now, in the strip cell the Top score board used to hold.
// v272: the FEED (the receipt feed - every receipt lives there since v267)
// leads the nav (user: "make the recipt feed infront of the local"): the
// desktop pills and the bottom dock both open with Feed, then Local, Link
// and Profile, and a fresh visit lands on the Feed tab.
// labelKey - the i18n dictionary key for the tab label (translated at render).
const TABS: { key: TabKey; labelKey: 'nav.local' | 'nav.link' | 'nav.profile' | 'nav.messages'; icon: typeof MapPin }[] = [
  { key: 'community', labelKey: 'nav.messages', icon: MessageSquare },
  { key: 'local', labelKey: 'nav.local', icon: MapPin },
  { key: 'guides', labelKey: 'nav.link', icon: Compass },
  { key: 'profile', labelKey: 'nav.profile', icon: UserCircle },
]

// The app-wide language option - a compact globe menu. Rendered in the
// header on every screen (landing + dashboard, guest + signed-in) so the
// language is always one tap away. The choice persists via the provider.
export function LanguageMenu() {
  const { t, lang, setLang } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0]

  return (
    <div className="relative" ref={ref}>
      <button
        data-testid="lang-switcher"
        onClick={() => setOpen(!open)}
        aria-label={t('header.language')}
        aria-expanded={open}
        className="flex items-center gap-1 px-1.5 sm:px-2 h-9 rounded-full text-xs font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Globe className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline max-w-[64px] truncate">{current.label}</span>
        <ChevronDown className="hidden sm:block w-3 h-3" />
      </button>
      {open && (
        <div
          data-testid="lang-menu"
          className="absolute right-0 top-10 z-50 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[160px]"
          role="listbox"
          aria-label={t('header.language')}
        >
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              data-testid={`lang-option-${l.code}`}
              role="option"
              aria-selected={l.code === lang}
              onClick={() => { setLang(l.code); setOpen(false) }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-accent flex items-center justify-between gap-3 ${
                l.code === lang ? 'text-primary font-semibold' : 'text-foreground'
              }`}
            >
              <span>{l.label}</span>
              {l.code === lang && <span className="text-xs">●</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Header({
  activeTab,
  onTabChange,
  onOpenMessages,
  incomingInvitationsCount,
  user,
  onSignUp,
  onLogin,
  onLogout,
  onEditProfile,
  onOpenNetwork,
  onDeactivateAccount,
  onOpenPost,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const { t, lang, setLang } = useLanguage()
  const [langOpen, setLangOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const isCompany = user?.accountType === 'COMPANY'
  // v254: guests browse the app - they get the auth actions, members get
  // the bell + account menu. The guest viewer (id === 'guest') counts as
  // a guest here even though it makes nav + dock render.
  const isGuestUser = !user || user.id === 'guest'
  // The demo viewer (id === 'guest', the old guest mode) has no account -
  // "Deactivate account" would 401-storm against the auth APIs, so the menu
  // omits it. "Sign out" stays: for the demo it simply ends the demo and
  // returns to the landing page.

  return (
    <>
    <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="mx-auto max-w-[1400px] px-2 sm:px-6 py-0.5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <img
            src="/logo-mark.png"
            alt="circubAwd"
            className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 rounded-md object-contain"
          />
          <span data-testid="app-version" className="hidden sm:inline text-[10px] font-semibold text-muted-foreground/50">
            {APP_VERSION}
          </span>
          <div className="min-w-0 hidden xl:block">
            <p className="text-xs text-muted-foreground italic truncate">
              {isCompany ? `${user?.companyName || 'Company'} · Business account` : 'Local price intelligence for travelers'}
            </p>
          </div>
        </div>

        {/* Nav tabs · desktop only (lg+) - phones AND tablets get the bottom
            tab bar below: six pills plus logo + language + theme + account
            cannot fit a 768-1023px header without clipping. */}
        {user && (
          <nav className="hidden lg:flex items-center gap-2 overflow-x-auto scrollbar-thin flex-1 min-w-0 justify-start">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.key
              const badge = tab.key === 'community' ? incomingInvitationsCount : 0
              return (
                <button
                  key={tab.key}
                  onClick={() => onTabChange(tab.key)}
                  data-testid={`nav-pill-${tab.key}`}
                  className={cn(
                    'relative flex items-center gap-1.5 px-1.5 py-2 sm:px-4 rounded-full text-sm font-medium transition-colors shrink-0',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={t(tab.labelKey)}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden lg:inline">{t(tab.labelKey)}</span>
                  {badge > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold bg-primary text-primary-foreground rounded-full">
                      {badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        )}

        {/* Auth actions */}
        {isGuestUser ? (
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <LanguageMenu />
            <ThemeToggle />
            {/* v275: the "Get the mobile app" button sits right next to Sign
                in (user: "have get mobil app button next to sign in") - the
                PWA IS the app store for circubAwd, so the install entry
                lives where visitors already look for a way in. Phone glyph
                on tight screens (32px, same footprint as the theme toggle),
                icon + "Get the app" label from sm up; both variants open the
                same one-tap Android / step-by-step iOS install flow. Guests
                only - members already run the installed app. */}
            <span data-testid="header-install" className="inline-flex">
              <PwaInstallButton
                compact
                iconOnly
                className="h-8 w-8 border-primary/30 bg-transparent text-primary shadow-none hover:bg-primary hover:text-primary-foreground sm:hidden"
              />
              <PwaInstallButton
                compact
                className="hidden h-9 border-primary/30 bg-transparent px-3 text-xs text-primary shadow-none hover:bg-primary hover:text-primary-foreground sm:inline-flex"
              />
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogin}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('header.signIn')}
            </Button>
            <Button
              onClick={onSignUp}
              size="sm"
              className="bg-primary hover:bg-primary/90"
            >
              {/* v276: the full "Sign up free" label is what pushed the guest
                  row 3px past the 320px viewport in prod (font metrics differ
                  a few px between environments) - below sm the button shows
                  the short header.signUp label, sm+ keeps the full one, so the
                  row fits 320 with real slack under any font rendering. */}
              <span className="sm:hidden">{t('header.signUp')}</span>
              <span className="hidden sm:inline">{t('header.signUpFree')}</span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            {/* v179: business link / unlink notifications - badge + panel */}
            <NotificationBell me={user} onOpenPost={onOpenPost} />
            <LanguageMenu />
            <ThemeToggle />
            <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-1.5 px-1.5 py-0.5 sm:gap-2 sm:px-2 sm:py-1.5 rounded-full hover:bg-accent transition-colors"
              aria-label="User menu"
            >
              <Avatar className="w-7 h-7 sm:w-8 sm:h-8 border border-accent">
                <AvatarFallback className="bg-primary/15 text-primary font-semibold text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-foreground leading-tight">
                  {isCompany ? user.companyName : user.name}
                </p>
                <p className="text-[10px] text-muted-foreground leading-tight flex items-center gap-0.5">
                  {isCompany ? (
                    <>
                      <Building2 className="w-2.5 h-2.5" /> Company
                    </>
                  ) : (
                    <>Personal</>
                  )}
                </p>
              </div>
              <ChevronDown className="hidden w-3.5 h-3.5 text-muted-foreground sm:block" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 sm:top-12 z-50 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[220px]">
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    onEditProfile()
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <UserCircle className="w-4 h-4 text-muted-foreground" />
                  {t('header.editProfile')}
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenNetwork()
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-muted-foreground" />
                  {t('header.myNetwork')}
                </button>
                {!isGuestUser && (
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenMessages()
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-muted-foreground" />
                  {t('nav.messages')}
                </button>
                )}
                <a
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  {t('header.contactUs')}
                </a>
                <a
                  href="/help"
                  onClick={() => setMenuOpen(false)}
                  className="mx-2 my-1 flex items-center gap-3 rounded-xl bg-teal-600/10 px-3 py-2.5 transition-colors hover:bg-teal-600/20 dark:bg-teal-400/10 dark:hover:bg-teal-400/20"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 dark:bg-teal-500">
                    <HelpCircle className="h-5 w-5 text-white" />
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {t('header.helpBoard')}
                  </span>
                </a>
                <a
                  href="/privacy"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  {t('header.privacy')}
                </a>
                <a
                  href="/terms"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-foreground flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  {t('header.terms')}
                </a>
                <div className="border-t border-border my-1" />
                {user.id !== 'guest' && (
                  <button
                    onClick={() => {
                      setMenuOpen(false)
                      onDeactivateAccount()
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-destructive flex items-center gap-2"
                  >
                    <UserX className="w-4 h-4" />
                    {t('header.deactivate')}
                  </button>
                )}
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-accent text-destructive flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  {t('header.signOut')}
                </button>
              </div>
            )}
          </div>
          </div>
        )}
      </div>
    </header>

    {/* ALWAYS-ON bottom tab bar - the four destinations (Local / Link /
        Profile / Feed; v252 removed Battle - it moved into the profile).
        v229: removed from the WEB VIEW on desktop
        (lg+) per user request ("remove the footer icons from the web views")
        - the top header nav pills (nav-pill-*) are the desktop navigation;
        phones, tablets and the installed PWA keep the docked tab bar.
        Full-width bar docked to the bottom on phones and tablets (with
        safe-area padding for the home indicator). The active tab wears the
        green pill, matching the app icon look. */}
    {user && (
      <nav
        className="fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label="Primary"
      >
        <div className="grid grid-cols-4 lg:px-2 lg:py-1">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.key
            const tabText = t(tab.labelKey)
            const badge = tab.key === 'community' ? incomingInvitationsCount : 0
            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                data-testid={`nav-tab-${tab.key}`}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 py-1.5 my-1 mx-1 rounded-full text-[10px] leading-tight font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground lg:hover:bg-accent'
                )}
                aria-current={isActive ? 'page' : undefined}
                aria-label={tabText}
              >
                <span className="relative">
                  <Icon className="w-[18px] h-[18px]" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[9px] font-semibold bg-primary text-primary-foreground rounded-full">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </span>
                <span>{tabText}</span>
              </button>
            )
          })}
        </div>
      </nav>
    )}
    </>
  )
}
