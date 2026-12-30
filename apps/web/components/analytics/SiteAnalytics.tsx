'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { GoogleAnalytics } from '@next/third-parties/google'
import { CLARITY_PROJECT_ID, GA4_MEASUREMENT_ID } from '@/lib/analytics-ids'
import { CONSENT_STORAGE_KEY, analyticsAllowed, storedDenial } from '@/lib/consent'
import { isMarketingPath } from '@/lib/marketing-paths'
import { regionAllowsAnalytics, readConsentRegionCookie } from '@/lib/consent-region'

// The only place GA4, Clarity and tally can load from. There is no cookie notice (Daniel, 2026-12-29): where the law
// asks for an opt-in first, they simply never load.
//
// ── Two gates, both required ─────────────────────────────────────────────────────────────────
// 1. The PATH: only the marketing allow-list (lib/marketing-paths.ts). Clarity records the screen, so a member's
//    console, a share link or /install's minted connector URL must never be on a page that can load it.
//    And it is the DOCUMENT's first path that must be on the list, not only the current one (verifier, #408, round 2):
//    a document that began on /install or /app and soft-navigated onto /methodology would otherwise load the recorder,
//    and Back would then render the off-list page inside it before anything could react. With this rule every page in
//    a recorded document's history is a marketing page, because every exit from one is a full load (below).
// 2. The VISITOR: the region allows it (lib/consent-region.ts; anything unknown does not), the browser does not send
//    Global Privacy Control, and the visitor did not decline while the old notice existed (lib/consent.ts).

function visitorAllows(): boolean {
  try {
    return analyticsAllowed({
      regionAllows: regionAllowsAnalytics(readConsentRegionCookie(document.cookie)),
      declined: storedDenial(window.localStorage.getItem(CONSENT_STORAGE_KEY)),
      globalPrivacyControl:
        (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true,
    })
  } catch {
    return false // Cookies or storage unreadable: load nothing.
  }
}

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

function loadClarity() {
  const w = window as unknown as { clarity?: ClarityFn }
  if (!w.clarity) {
    const queue: ClarityFn = Object.assign((...args: unknown[]) => (queue.q = queue.q ?? []).push(args), {})
    w.clarity = queue
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`
    document.head.appendChild(script)
  }
  // Analytics only: we run no ads.
  w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
}

// tally (~/dobby/tally, tally.goldenfrijoles.com): our own analytics, page views, Web Vitals and JavaScript errors, no
// cookies and no IP stored. It still loads only here, behind the same two gates as GA4 and Clarity.
function loadTally() {
  if (document.querySelector('script[data-site="goldenfrijoles"]')) return
  const script = document.createElement('script')
  script.defer = true
  script.src = 'https://tally.goldenfrijoles.com/t.js'
  script.dataset.site = 'goldenfrijoles'
  document.head.appendChild(script)
}

export function SiteAnalytics() {
  const pathname = usePathname()
  // Read once per document: this component lives in the root layout, which a soft navigation never remounts. `null`
  // on the server, where nothing renders anyway.
  const [firstPath] = useState(() => (typeof window === 'undefined' ? null : window.location.pathname))
  const onMarketing = firstPath !== null && isMarketingPath(firstPath) && isMarketingPath(pathname ?? '')
  // False until mounted: the server reads neither localStorage nor the browser's signal, so the server HTML never
  // carries a third-party tag. Read once per document.
  const [visitorOk, setVisitorOk] = useState(false)
  useEffect(() => setVisitorOk(visitorAllows()), [])

  const allowed = onMarketing && visitorOk

  // Whether THIS document has third-party scripts running. They cannot be unloaded, and a client-side navigation keeps
  // the document: a soft link from the landing to /install or /app would carry Clarity's recorder onto a page that must
  // never be recorded. So leaving the allow-list after they loaded costs a full load, which starts a clean document.
  const thirdPartiesLoaded = useRef(false)

  // The reload below runs AFTER the next page has rendered, so on its own it is too late: the console would be in the
  // recording for a frame (verifier, #408). So once third parties run, a click on an internal link to an off-list page
  // becomes a full load BEFORE Next's <Link> handles it (capture phase, document level, ahead of React's root
  // listener; <Link> skips a click whose default was prevented). Programmatic pushes are handled where they are made
  // (`app/login/login-form.tsx` assigns `window.location`); the reload stays as the backstop for anything else.
  useEffect(() => {
    if (!allowed) return
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return
      const url = new URL(anchor.href, window.location.href)
      // /login and /signup are on the list but redirect a signed-in member to /app on the server; a soft visit would
      // render that redirect inside this document (verifier, #408, round 3). So they are full loads too.
      const redirectsOffList = url.pathname === '/login' || url.pathname === '/signup'
      if (url.origin !== window.location.origin || (isMarketingPath(url.pathname) && !redirectsOffList))
        return
      event.preventDefault()
      window.location.assign(url.href)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [allowed])

  useEffect(() => {
    if (allowed) {
      loadClarity()
      loadTally()
      thirdPartiesLoaded.current = true
    } else if (!onMarketing && thirdPartiesLoaded.current) {
      window.location.reload()
    }
  }, [allowed, onMarketing])

  return allowed ? <GoogleAnalytics gaId={GA4_MEASUREMENT_ID} /> : null
}
